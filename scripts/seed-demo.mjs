/**
 * Seed dữ liệu demo cho 1 user (đăng nhập: demo@logiflow.local / 123456)
 * Chạy: node scripts/seed-demo.mjs
 */
import dotenv from "dotenv";
import mongoose from "mongoose";
import { configenv } from "../src/common/configs/configenv.js";
import { User } from "../src/modules/user/user.model.js";
import { Agency } from "../src/modules/Agency/agency.model.js";
import { Provider } from "../src/modules/Provider/provider.model.js";
import { Category } from "../src/modules/category/category.model.js";
import { Product } from "../src/modules/product/product.model.js";
import { Customer } from "../src/modules/customer/customer.model.js";
import { getOrCreateAgencyForUser } from "../src/modules/Agency/agency.service.js";

dotenv.config();

const DEMO_EMAIL = "demo@logiflow.local";
const DEMO_PASSWORD = "123456";

const run = async () => {
  await mongoose.connect(configenv.MONGODB_URI);

  let user = await User.findOne({ email: DEMO_EMAIL });
  if (!user) {
    user = await User.create({
      name: "Demo LogiFlow",
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
      isVerified: true,
      phoneNumber: 901234567,
    });
    console.log("Đã tạo user demo:", DEMO_EMAIL);
  } else {
    user.isVerified = true;
    await user.save();
    console.log("User demo đã tồn tại:", DEMO_EMAIL);
  }

  const agency = await getOrCreateAgencyForUser(user, {
    name: "Demo Đại lý LogiFlow",
    phone: "0901234567",
    address: "123 Đường Demo, TP.HCM",
  });

  const existingProviders = await Provider.countDocuments({
    agencyId: agency._id,
    deletedAt: null,
  });
  if (existingProviders > 0) {
    console.log("Agency đã có dữ liệu — bỏ qua seed (xóa data agency nếu muốn seed lại).");
    await mongoose.disconnect();
    return;
  }

  const ncc1 = await Provider.create({
    name: "Công ty TNHH Thiết bị ABC",
    phone: "0281234567",
    email: "abc@supplier.vn",
    address: "Quận 7, TP.HCM",
    agencyId: agency._id,
    debt: 0,
  });
  const ncc2 = await Provider.create({
    name: "Nhà phân phối XYZ",
    phone: "0287654321",
    email: "xyz@supplier.vn",
    address: "Quận Bình Thạnh, TP.HCM",
    agencyId: agency._id,
    debt: 5000000,
  });

  const cat1 = await Category.create({
    name: "Tai nghe",
    providerId: ncc1._id,
    agencyId: agency._id,
  });
  const cat2 = await Category.create({
    name: "Chuột máy tính",
    providerId: ncc1._id,
    agencyId: agency._id,
  });
  const cat3 = await Category.create({
    name: "Bàn phím",
    providerId: ncc2._id,
    agencyId: agency._id,
  });

  await Product.create([
    {
      sku: `DEMO-HP-001-${agency._id.toString().slice(-4)}`,
      name: "Tai nghe Bluetooth X1",
      categoryId: cat1._id,
      providerId: ncc1._id,
      agencyId: agency._id,
      unit: "cái",
      costPrice: 250000,
      sellPrice: 399000,
      stock: 50,
      minStock: 10,
    },
    {
      sku: `DEMO-MS-002-${agency._id.toString().slice(-4)}`,
      name: "Chuột không dây M2",
      categoryId: cat2._id,
      providerId: ncc1._id,
      agencyId: agency._id,
      unit: "cái",
      costPrice: 120000,
      sellPrice: 199000,
      stock: 80,
      minStock: 15,
    },
    {
      sku: `DEMO-KB-003-${agency._id.toString().slice(-4)}`,
      name: "Bàn phím cơ K3",
      categoryId: cat3._id,
      providerId: ncc2._id,
      agencyId: agency._id,
      unit: "cái",
      costPrice: 800000,
      sellPrice: 1299000,
      stock: 20,
      minStock: 5,
    },
  ]);

  await Customer.create([
    {
      name: "Khách lẻ An",
      phone: "0911111111",
      email: "an@customer.vn",
      address: "Quận 1, TP.HCM",
      debt: 0,
      agencyId: agency._id,
    },
    {
      name: "Cửa hàng Bình Minh",
      phone: "0922222222",
      email: "binhminh@customer.vn",
      address: "Quận 3, TP.HCM",
      debt: 2000000,
      agencyId: agency._id,
    },
  ]);

  console.log("Seed demo hoàn tất.");
  console.log(`Đăng nhập: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
  await mongoose.disconnect();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
