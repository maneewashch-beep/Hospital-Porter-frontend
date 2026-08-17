<template>
  <div>
    <!-- แถบด้านบน (Header) -->
    <header class="top-header">
      <button class="mobile-toggle" @click="toggleSidebar">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
          <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/>
        </svg>
      </button>
      <div class="header-spacer"></div>
      
      <ClientOnly>
        <template v-if="isLoggedIn">
          <button class="btn-icon">🔔 แจ้งเตือน</button>
          <button class="btn-login" style="margin-left: 15px;" @click="handleLogout">
            ออกจากระบบ
          </button>
        </template>
        <template v-else>
          <NuxtLink to="/login">
            <button class="btn-login">เข้าสู่ระบบ</button>
          </NuxtLink>
        </template>
      </ClientOnly>
    </header>

    <div class="sidebar-overlay" v-if="isSidebarOpen" @click="toggleSidebar"></div>

    <!-- แถบเมนูด้านซ้าย (Sidebar) -->
    <aside class="left-sidebar" :class="{ 'open': isSidebarOpen }">
      
      <!-- 🌟 ส่วนหัวที่ปรับปรุง UI ใหม่ (Logo + User Info) -->
      <div class="sidebar-brand">
        <!-- ใส่รูปโลโก้ (นำไฟล์ไปวางในโฟลเดอร์ public/images/ ของโปรเจกต์) -->
        <img src="../public/hospital-logo.png" alt="Hospital Logo" class="brand-logo" />
        
        <h2>ระบบเวรเปล</h2>

        <ClientOnly>
          <!-- แสดงข้อมูลเมื่อ Login แล้ว -->
          <div v-if="isLoggedIn" class="user-profile-badge">
            <span class="user-name">👤 {{ currentUsername }}</span>
            <span class="user-role-tag">{{ currentRole }}</span>
          </div>
          <!-- แสดงข้อความเมื่อยังไม่ Login -->
          <p v-else class="login-prompt">กรุณาเข้าสู่ระบบ</p>
        </ClientOnly>
      </div>
      
      <nav class="sidebar-nav">
        <ClientOnly>
          <template v-for="(menu, index) in menuItems" :key="index">
            <template v-if="!isLoggedIn || menu.roles.includes(currentRole) || currentRole === 'admin'">
              
              <div 
                v-if="!isLoggedIn" 
                class="nav-item disabled-menu"
                @click="promptLogin"
              >
                {{ menu.name }}
              </div>
              
              <NuxtLink 
                v-else
                :to="menu.path" 
                class="nav-item"
                active-class="active"
              >
                {{ menu.name }}
              </NuxtLink>

            </template>
          </template>
        </ClientOnly>
      </nav>
    </aside>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '~/composables/UserStore' 
import { useService } from '~/composables/useAuthService' 

const isSidebarOpen = ref(false)
const toggleSidebar = () => {
  isSidebarOpen.value = !isSidebarOpen.value
}

const userStore = useUserStore()
const { logout } = useService()
const router = useRouter()

const isLoggedIn = computed(() => !!userStore.token)
const currentRole = computed(() => userStore.role ? userStore.role.toLowerCase() : '')

// 🌟 ดึงชื่อผู้ใช้งานมาจาก JWT Token (อ้างอิงจากฟิลด์ username ในตาราง users)[cite: 1]
const currentUsername = computed(() => userStore.user?.user || 'เจ้าหน้าที่')

onMounted(() => {
  userStore.loadUser()
})

const menuItems = ref([
  { name: 'ข้อมูลส่วนตัว (Profile)', path: '/profile', roles: ['nurse', 'employee', 'manager', 'supervisor', 'admin'] },
  { name: 'สร้าง/แจ้งงานใหม่', path: '/works/create', roles: ['nurse', 'manager'] },
  { name: 'รายการงานประจำวัน', path: '/works', roles: ['nurse', 'employee', 'manager'] },
  { name: 'คิวงานที่ได้รับมอบหมาย', path: '/employee/assign', roles: ['employee'] },
  { name: 'จัดการข้อมูลพนักงาน / จ่ายงาน', path: '/manager/employees', roles: ['manager'] },
  { name: 'ประวัติการแจ้งงาน (แผนก)', path: '/history/ward', roles: ['nurse', 'supervisor'] },
  { name: 'ประวัติการรับงาน (พนักงาน)', path: '/history/employee', roles: ['employee', 'manager', 'supervisor'] },
  { name: 'ประวัติการแจ้งงาน (ผู้จัดการ)', path: '/history/manager', roles: ['manager', 'supervisor'] },
  { name: 'ภาพรวมประวัติทั้งหมด', path: '/supervisor/dashboard', roles: ['supervisor'] },
  { name: 'จัดการผู้ใช้งานระบบ', path: '/admin/users', roles: ['admin'] }
])

const promptLogin = () => {
  alert('กรุณาเข้าสู่ระบบเพื่อใช้งานเมนูนี้ครับ')
  router.push('/Login')
}

const handleLogout = async () => {
  await logout()
}
</script>

<style scoped>
/* 🌟 CSS เพิ่มเติมสำหรับ Logo และป้ายชื่อ */
.brand-logo {
  width: 75px;
  height: 75px;
  object-fit: contain;
  margin: 0 auto 10px auto;
  display: block;
  background-color: rgba(255, 255, 255, 0.9);
  border-radius: 50%;
  padding: 8px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease;
}

.brand-logo:hover {
  transform: scale(1.05);
}

.user-profile-badge {
  margin-top: 15px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.user-name {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-brand, #2C5270);
  letter-spacing: 0.3px;
}

.user-role-tag {
  background: linear-gradient(135deg, #5085A5 0%, #3E728E 100%);
  color: #FFFFFF;
  padding: 4px 14px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
  text-transform: capitalize; /* ทำให้ตัวพิมพ์เล็กกลายเป็นตัวพิมพ์ใหญ่ตัวแรกอัตโนมัติ */
  box-shadow: 0 2px 8px rgba(80, 133, 165, 0.3);
}

.login-prompt {
  margin-top: 10px;
  font-size: 14px;
  opacity: 0.8;
}

.btn-icon {
  background: none;
  border: none;
  font-size: 16px;
  cursor: pointer;
  color: var(--text-brand, #2C5270);
  transition: opacity 0.2s;
}
.btn-icon:hover {
  opacity: 0.7;
}

.nav-item.disabled-menu {
  opacity: 0.4;
  cursor: not-allowed;
  background-color: transparent;
}
.nav-item.disabled-menu:hover {
  background-color: transparent;
}

@import '~/assets/css/style.css';
</style>