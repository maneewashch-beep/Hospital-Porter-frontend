<template>
  <div class="login-wrapper">
    <div class="login-card">
      <img src="../public/hospital-logo.png" alt="Hospital Logo" class="brand-logo" />
      <h1 class="title">เข้าสู่ระบบ</h1> 
      
      <div class="input-group">
        <label for="username">Username</label>
        <input type="text" id="username" v-model="u" placeholder="กรอกชื่อผู้ใช้งาน" @keyup.enter="handleLogin">
      </div>
      
      <div class="input-group password-group">
        <label for="password">Password</label>
        <div class="password-wrapper">
          <input 
            :type="showPassword ? 'text' : 'password'" 
            id="password" 
            v-model="p" 
            placeholder="กรอกรหัสผ่าน"
            @keyup.enter="handleLogin"
          >
          <button type="button" class="toggle-password" @click="showPassword = !showPassword">
            <!-- Icon เปิดตา -->
            <svg v-if="showPassword" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#7b9eb0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
              <circle cx="12" cy="12" r="3"></circle>
            </svg>
            <!-- Icon ปิดตา -->
            <svg v-else xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#7b9eb0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
              <line x1="1" y1="1" x2="23" y2="23"></line>
            </svg>
          </button>
        </div>
      </div>

      <div class="action-buttons">
        <button class="btn-primary" @click="handleLogin" :disabled="isLoading">
          {{ isLoading ? 'กำลังตรวจสอบ...' : 'Login' }}
        </button>
        <NuxtLink to="/">
          <button class="btn-secondary" type="button">กลับสู่หน้าหลัก</button>
        </NuxtLink>
      </div>
    </div>

    <!-- 🌟 Custom Alert (MessageBox แบบสวยงาม) -->
    <div v-if="alert.show" class="alert-overlay">
      <div :class="['alert-box', alert.type]">
        
        <!-- วงกลมไอคอน -->
        <div class="icon-wrapper">
          <svg v-if="alert.type === 'success'" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="44" height="44">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path>
          </svg>
          <svg v-else xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="44" height="44">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </div>

        <h3 class="alert-title">{{ alert.title }}</h3>
        <p class="alert-message">{{ alert.message }}</p>
        
        <!-- โชว์จุดโหลดไข่ปลา ตอน Login สำเร็จ -->
        <div v-if="alert.type === 'success'" class="loading-dots">
          <span></span><span></span><span></span>
        </div>

        <!-- ปุ่มตกลง (เฉพาะเมื่อเกิดข้อผิดพลาด) -->
        <button v-if="alert.type === 'error'" @click="alert.show = false" class="btn-alert-close">ตกลง</button>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useService } from '../composables/useAuthService';
import { useUserStore } from '../composables/UserStore';

const router = useRouter();
const { login } = useService();
const userStore = useUserStore();

const u = ref("");
const p = ref("");
const showPassword = ref(false);
const isLoading = ref(false);

const alert = ref({
  show: false,
  type: 'success', 
  title: '',
  message: ''
});

const handleLogin = async () => {
  if (!u.value || !p.value) {
    showAlert('error', 'ข้อมูลไม่ครบถ้วน', 'กรุณากรอก Username และ Password ให้ครบถ้วน');
    return;
  }

  isLoading.value = true;
  try {
    const response = await login(u.value, p.value);
    
    if (response && response.success === false) {
      throw new Error(response.message || 'ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง');
    }
    userStore.loadUser();

    showAlert('success', 'เข้าสู่ระบบสำเร็จ', 'กำลังพาคุณเข้าสู่ระบบ กรุณารอสักครู่...');
    setTimeout(() => {
      alert.value.show = false;
      
      const role = userStore.role ? userStore.role.toLowerCase() : '';
      
      // เช็ค Role แล้วเปลี่ยนหน้า
      if(role === 'nurse') router.push('/Nurse');
      else if(role === 'employee') router.push('/Employee');
      else if(role === 'manager') router.push('/Manager');
      else if(role === 'supervisor') router.push('/Supervisor');
      else if(role === 'admin') router.push('/Admin');
      else router.push('/'); // ถ้าหา role ไม่เจอให้กลับหน้าหลัก
      
    }, 1500);

  } catch (error) {
    const errorMsg = error.response?.data?.message || error.message || 'ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง';
    showAlert('error', 'เข้าสู่ระบบล้มเหลว', errorMsg);
  } finally {
    isLoading.value = false;
  }
};

const showAlert = (type, title, message) => {
  alert.value = { show: true, type, title, message };
};
</script>

<style scoped>
@import '~/assets/css/style.css';

.login-wrapper {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Prompt', sans-serif;
  padding: 20px;
  background: linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%);
}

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

.input-group input {
  width: 100%;
  padding: 12px 15px;
  border: 2px solid #e0f2fe;
  border-radius: 12px;
  font-size: 15px;
  outline: none;
  transition: all 0.3s ease;
  box-sizing: border-box;
  background-color: #f8fafc;
  font-family: inherit;
}

.input-group input:focus {
  border-color: #38bdf8;
  background-color: #ffffff;
  box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.2);
}

.password-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.password-wrapper input {
  padding-right: 45px; 
}

.toggle-password {
  position: absolute;
  right: 12px;
  background: transparent;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  transition: 0.2s;
}
.toggle-password:hover svg {
  stroke: #0284c7;
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 30px;
}

.btn-primary {
  width: 100%;
  background: linear-gradient(135deg, #38bdf8 0%, #0284c7 100%);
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

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 12px rgba(2, 132, 199, 0.3);
}
.btn-primary:disabled {
  background: #cbd5e1;
  cursor: not-allowed;
  box-shadow: none;
}

.btn-secondary {
  width: 100%;
  background: #ffffff;
  color: #0284c7;
  padding: 14px;
  border: 2px solid #e0f2fe;
  border-radius: 12px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-secondary:hover {
  background: #f0f9ff;
  border-color: #38bdf8;
}

/* ========================================= */
/* 🌟 สไตล์ MessageBox ระดับพรีเมียม */
/* ========================================= */
.alert-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(15, 23, 42, 0.55);
  backdrop-filter: blur(5px);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
}

.alert-box {
  background: #ffffff;
  padding: 40px;
  border-radius: 24px;
  text-align: center;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.15);
  min-width: 320px;
  max-width: 420px;
  animation: popIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.icon-wrapper {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
}

.success .icon-wrapper {
  background: #dcfce7;
  color: #16a34a;
}

.error .icon-wrapper {
  background: #fee2e2;
  color: #dc2626;
}

.alert-title {
  margin: 0 0 10px 0;
  font-size: 22px;
  font-weight: 700;
}

.success .alert-title { color: #15803d; }
.error .alert-title { color: #b91c1c; }

.alert-message {
  color: #64748b;
  font-size: 15px;
  margin: 0 0 25px 0;
  line-height: 1.6;
}

/* ปุ่มตกลงของ Error */
.btn-alert-close {
  background: #fee2e2;
  color: #b91c1c;
  border: none;
  padding: 12px 35px;
  border-radius: 10px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: 0.2s;
  width: 100%;
}
.btn-alert-close:hover {
  background: #fecaca;
}

/* อนิเมชันจุดโหลดตอน Success */
.loading-dots {
  display: flex;
  justify-content: center;
  gap: 6px;
}
.loading-dots span {
  width: 8px;
  height: 8px;
  background-color: #22c55e;
  border-radius: 50%;
  animation: bounce 1.4s infinite ease-in-out both;
}
.loading-dots span:nth-child(1) { animation-delay: -0.32s; }
.loading-dots span:nth-child(2) { animation-delay: -0.16s; }

@keyframes bounce {
  0%, 80%, 100% { transform: scale(0); }
  40% { transform: scale(1); }
}

@keyframes popIn {
  0% { transform: scale(0.8); opacity: 0; }
  100% { transform: scale(1); opacity: 1; }
}
</style>