/**
 * Test PO: lọc SP theo NCC, tạo đơn nợ, trả công nợ.
 * Chạy khi BE đang chạy: node scripts/test-po-flow.mjs
 */
import dotenv from "dotenv";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { configenv } from "../src/common/configs/configenv.js";
import { User } from "../src/modules/user/user.model.js";
import { Agency } from "../src/modules/Agency/agency.model.js";
import { Provider } from "../src/modules/Provider/provider.model.js";
import { Category } from "../src/modules/category/category.model.js";
import { Product } from "../src/modules/product/product.model.js";
import { getOrCreateAgencyForUser } from "../src/modules/Agency/agency.service.js";

dotenv.config();

const suffix = Date.now();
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

  const user = await User.create({
    name: `PO Test ${suffix}`,
    email: `po_test_${suffix}@test.local`,
    password: "123456",
    isVerified: true,
  });
  const agency = await getOrCreateAgencyForUser(user);
  const token = jwt.sign(
    { userId: user._id, role: "user" },
    configenv.JWT_SECRET,
    { expiresIn: "1h" },
  );

  const p1 = await api("/providers", token, "POST", {
    name: `NCC Alpha ${suffix}`,
    phone: "0903000001",
  });
  const p2 = await api("/providers", token, "POST", {
    name: `NCC Beta ${suffix}`,
    phone: "0903000002",
  });
  const provA = p1.data.data._id;
  const provB = p2.data.data._id;

  const catA = await api("/categories", token, "POST", {
    name: `Cat A ${suffix}`,
    providerId: provA,
  });
  const catB = await api("/categories", token, "POST", {
    name: `Cat B ${suffix}`,
    providerId: provB,
  });

  await api("/products", token, "POST", {
    name: `SP Alpha ${suffix}`,
    categoryId: catA.data.data._id,
    unit: "cái",
    costPrice: 100000,
    sellPrice: 150000,
    stock: 10,
  });
  await api("/products", token, "POST", {
    name: `SP Beta ${suffix}`,
    categoryId: catB.data.data._id,
    unit: "cái",
    costPrice: 200000,
    sellPrice: 250000,
    stock: 5,
  });

  const filtered = await api(`/products?providerId=${provA}`, token);
  const names = (filtered.data?.data || []).map((p) => p.name);
  const filterOk =
    names.length === 1 && names[0].includes("Alpha") && !names.some((n) => n.includes("Beta"));

  const productsA = filtered.data.data;
  const poRes = await api("/purchase-orders", token, "POST", {
    providerId: provA,
    items: [
      {
        productId: productsA[0]._id,
        qtyOrdered: 10,
        costPrice: 100000,
      },
    ],
    paidAmount: 500000,
  });
  const po = poRes.data?.data;
  const poOk = poRes.status === 201 && po?.debtAmount === 500000;

  const payRes = await api("/payments", token, "POST", {
    partyType: "provider",
    partyId: provA,
    amount: 300000,
    method: "cash",
    note: `Trả nợ test ${suffix}`,
  });
  const payOk = payRes.status === 200 || payRes.status === 201;

  const provAfter = await Provider.findById(provA);
  const debtOk = provAfter?.debt === 200000;

  console.log("Filter SP theo NCC:", filterOk ? "PASS" : "FAIL", names);
  console.log("Tạo PO có nợ:", poOk ? "PASS" : "FAIL", po?.debtAmount);
  console.log("Trả công nợ:", payOk && debtOk ? "PASS" : "FAIL", provAfter?.debt);

  await Product.deleteMany({ name: { $regex: suffix } });
  await Category.deleteMany({ name: { $regex: suffix } });
  await Provider.deleteMany({ name: { $regex: suffix } });
  await Agency.deleteOne({ _id: agency._id });
  await User.deleteOne({ _id: user._id });
  await mongoose.disconnect();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
