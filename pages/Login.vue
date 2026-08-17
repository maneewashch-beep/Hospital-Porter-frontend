<template>
  <div class="login-wrapper">
    <div class="login-card">
      <img src="../public/hospital-logo.png" alt="Hospital Logo" class="brand-logo" />
      <h1 class="title">เข้าสู่ระบบ</h1> 
      
      <div class="input-group">
        <label for="username">Username</label>
        <input type="text" id="username" v-model="u" placeholder="กรอกชื่อผู้ใช้งาน">
      </div>
      
      <div class="input-group">
        <label for="password">Password</label>
        <input type="password" id="password" v-model="p" placeholder="กรอกรหัสผ่าน">
      </div>

      <div class="action-buttons">
        <button class="btn-primary" @click="login(u,p)">Login</button>
        <NuxtLink to="/">
          <button class="btn-secondary">กลับสู่หน้าหลัก</button>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useService } from '../composables/useAuthService';

const { login } = useService();

const u = ref("");
const p = ref("");
</script>

<style scoped>
@import '~/assets/css/style.css';

/* จัดให้อยู่กึ่งกลางหน้าจอและไล่สีพื้นหลัง */
.login-wrapper {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Prompt', sans-serif; /* แนะนำให้ใช้ฟอนต์ที่อ่านง่ายเช่น Prompt */
  padding: 20px;
}

/* พื้นหลังสีขาวแบบการ์ด */
.login-card {
  background: #ffffff;
  padding: 40px 30px;
  border-radius: 24px;
  box-shadow: 0 10px 25px rgba(56, 189, 248, 0.15);
  width: 100%;
  max-width: 400px;
  text-align: center;
}

.brand-logo {
  width: 120px;
  height: auto;
  margin-bottom: 15px;
}

.title {
  color: #0284c7;
  font-size: 26px;
  margin-bottom: 30px;
  font-weight: 600;
}

.input-group {
  text-align: left;
  margin-bottom: 20px;
}

.input-group label {
  display: block;
  margin-bottom: 8px;
  color: #0ea5e9;
  font-size: 14px;
  font-weight: 500;
}

/* ตกแต่งช่อง Input */
.input-group input {
  width: 100%;
  padding: 12px 15px;
  border: 2px solid #e0f2fe;
  border-radius: 12px;
  font-size: 16px;
  outline: none;
  transition: all 0.3s ease;
  box-sizing: border-box;
  background-color: #f8fafc;
}

.input-group input:focus {
  border-color: #38bdf8;
  background-color: #ffffff;
  box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.2);
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 30px;
}

/* ปุ่ม Login สีฟ้าสดใส */
.btn-primary {
  width: 100%;
  background: #38bdf8;
  color: white;
  padding: 14px;
  border: none;
  border-radius: 12px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 6px rgba(56, 189, 248, 0.3);
}

.btn-primary:hover {
  background: #0ea5e9;
  transform: translateY(-2px);
  box-shadow: 0 6px 12px rgba(14, 165, 233, 0.3);
}

/* ปุ่มกลับหน้าหลัก แบบเส้นขอบ */
.btn-secondary {
  width: 100%;
  background: #ffffff;
  color: #38bdf8;
  padding: 14px;
  border: 2px solid #38bdf8;
  border-radius: 12px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-secondary:hover {
  background: #f0f9ff;
  color: #0ea5e9;
  border-color: #0ea5e9;
}
</style>