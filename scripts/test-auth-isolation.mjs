/**
 * Kiểm tra: mỗi user chỉ thấy dữ liệu agency của mình.
 * Chạy: node scripts/test-auth-isolation.mjs
 */
import dotenv from "dotenv";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { configenv } from "../src/common/configs/configenv.js";
import { User } from "../src/modules/user/user.model.js";
import { Agency } from "../src/modules/Agency/agency.model.js";
import { Provider } from "../src/modules/Provider/provider.model.js";
import { getOrCreateAgencyForUser } from "../src/modules/Agency/agency.service.js";

dotenv.config();

const suffix = Date.now();
const users = [
  { name: `Iso A ${suffix}`, email: `iso_a_${suffix}@test.local` },
  { name: `Iso B ${suffix}`, email: `iso_b_${suffix}@test.local` },
];

const tokenFor = (userId) =>
  jwt.sign({ userId, role: "user" }, configenv.JWT_SECRET, { expiresIn: "1h" });

const api = async (path, token, method = "GET", body) => {
  const res = await fetch(`http://localhost:3000/api${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
};

const run = async () => {
  await mongoose.connect(configenv.MONGODB_URI);
  const created = [];

  for (const u of users) {
    const user = await User.create({
      ...u,
      password: "123456",
      isVerified: true,
    });
    const agency = await getOrCreateAgencyForUser(user);
    created.push({ user, agency });
  }

  const [a, b] = created;
  const tokenA = tokenFor(a.user._id);
  const tokenB = tokenFor(b.user._id);

  await api("/providers", tokenA, "POST", {
    name: `NCC User A ${suffix}`,
    phone: "0901000001",
  });
  await api("/providers", tokenB, "POST", {
    name: `NCC User B ${suffix}`,
    phone: "0902000002",
  });

  const listA = await api("/providers", tokenA);
  const listB = await api("/providers", tokenB);

  const namesA = (listA.data?.data || []).map((p) => p.name);
  const namesB = (listB.data?.data || []).map((p) => p.name);

  const aOnlyOwn = namesA.every((n) => n.includes("User A"));
  const bOnlyOwn = namesB.every((n) => n.includes("User B"));
  const noLeakA = !namesA.some((n) => n.includes("User B"));
  const noLeakB = !namesB.some((n) => n.includes("User A"));

  console.log("User A providers:", namesA);
  console.log("User B providers:", namesB);
  console.log(
    aOnlyOwn && bOnlyOwn && noLeakA && noLeakB
      ? "PASS: Dữ liệu tách riêng theo user/agency"
      : "FAIL: Có rò rỉ dữ liệu giữa các user",
  );

  await Provider.deleteMany({
    name: { $regex: suffix },
  });
  await Agency.deleteMany({ _id: { $in: [a.agency._id, b.agency._id] } });
  await User.deleteMany({ _id: { $in: [a.user._id, b.user._id] } });
  await mongoose.disconnect();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
