<template>
  <div class="layout-container">
    <Navbar />

    <main class="main-content">
      <div class="content-wrapper">
        
        <div class="header-actions">
          <h2>ข้อมูลส่วนตัว (Profile)</h2>
          <button 
            v-if="!isEditing" 
            class="btn-primary" 
            @click="isEditing = true"
          >
            แก้ไขข้อมูล
          </button>
        </div>
        <hr class="pastel-hr" />

        <div v-if="isLoading" class="loading-text">กำลังโหลดข้อมูลโปรไฟล์...</div>
        
        <div v-else class="profile-container">
          
          <!-- 🌟 ส่วนแสดงผลโปรไฟล์ (View Mode) -->
          <div v-if="!isEditing" class="profile-view">
            <div class="profile-header-card">
              <div class="avatar-large">
                <img v-if="profileData.image_url" :src="profileData.image_url" alt="Profile" />
                <span v-else>{{ getInitials() }}</span>
              </div>
              <div class="profile-title">
                <h3>{{ profileData.prename || '' }}{{ profileData.first_name || 'ยังไม่ระบุชื่อ' }} {{ profileData.last_name || '' }}</h3>
                <span class="role-badge">{{ formatRoleName(currentRole) }}</span>
              </div>
            </div>

            <div class="profile-details-card">
              <h4 class="section-title">รายละเอียดข้อมูลติดต่อ</h4>
              <div class="detail-grid">
                <div class="detail-item">
                  <span class="detail-label">คำนำหน้า:</span>
                  <span class="detail-value">{{ profileData.prename || '-' }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">ชื่อจริง:</span>
                  <span class="detail-value">{{ profileData.first_name || '-' }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">นามสกุล:</span>
                  <span class="detail-value">{{ profileData.last_name || '-' }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">เบอร์โทรศัพท์:</span>
                  <span class="detail-value">{{ profileData.phone_number || '-' }}</span>
                </div>
              </div>
              <div v-if="isNewProfile" class="empty-state-alert">
                ⚠️ คุณยังไม่ได้ตั้งค่าโปรไฟล์ กรุณากดปุ่ม "แก้ไขข้อมูล" ด้านบนเพื่อเพิ่มข้อมูลส่วนตัวของคุณ
              </div>
            </div>
          </div>

          <!-- 🌟 ส่วนแก้ไขโปรไฟล์ (Edit Mode) -->
          <form v-else @submit.prevent="saveProfile" class="profile-edit pastel-form">
            <div class="profile-header-card edit-mode-card">
              <h4 style="margin: 0; color: #0284c7;">{{ isNewProfile ? '✨ สร้างโปรไฟล์ใหม่' : '✏️ อัปเดตข้อมูลส่วนตัว' }}</h4>
            </div>

            <div class="form-row">
              <div class="form-group" style="flex: 0.5;">
                <label>คำนำหน้า <span class="required">*</span></label>
                <select v-model="formData.prename" required class="pastel-select">
                  <option value="" disabled>เลือก</option>
                  <option value="นาย">นาย</option>
                  <option value="นาง">นาง</option>
                  <option value="นางสาว">นางสาว</option>
                </select>
              </div>
              <div class="form-group" style="flex: 1;">
                <label>ชื่อจริง <span class="required">*</span></label>
                <input type="text" v-model="formData.first_name" required class="pastel-input" placeholder="กรอกชื่อจริง" />
              </div>
              <div class="form-group" style="flex: 1;">
                <label>นามสกุล <span class="required">*</span></label>
                <input type="text" v-model="formData.last_name" required class="pastel-input" placeholder="กรอกนามสกุล" />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group" style="flex: 1;">
                <label>เบอร์โทรศัพท์ติดต่อ</label>
                <input type="tel" v-model="formData.phone_number" class="pastel-input" placeholder="เช่น 0812345678" />
              </div>
            </div>

            <div class="form-actions">
              <button type="submit" class="btn-primary btn-save" :disabled="isSaving">
                {{ isSaving ? 'กำลังบันทึก...' : '💾 บันทึกข้อมูล' }}
              </button>
              <button type="button" class="btn-secondary" @click="cancelEdit" :disabled="isSaving">
                ยกเลิก
              </button>
            </div>
          </form>

        </div>

      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '~/composables/UserStore'
import { useNurseService } from '~/composables/useNurseService'
import { useManagerService } from '~/composables/useManagerService'
import { useEmployeeService } from '~/composables/useEmployeeService'
import { useSuperVisorService } from '~/composables/useSuperVisorService'
import { useAdminService } from '~/composables/useAdminService'

const userStore = useUserStore()
const nurseService = useNurseService()
const managerService = useManagerService()
const employeeService = useEmployeeService()
const supervisorService = useSuperVisorService()
const adminService = useAdminService()

const isLoading = ref(true)
const isSaving = ref(false)
const isEditing = ref(false)
const isNewProfile = ref(false) // เช็คว่าเป็นโปรไฟล์ใหม่ที่ยังไม่มีข้อมูลหรือไม่

const currentRole = computed(() => userStore.role ? userStore.role.toLowerCase() : '')

const profileData = ref({
  prename: '',
  first_name: '',
  last_name: '',
  phone_number: '',
  image_url: ''
})

const formData = ref({ ...profileData.value })

// ==========================================
// 1. โหลดข้อมูลโปรไฟล์ตาม Role
// ==========================================
const loadProfile = async () => {
  isLoading.value = true
  try {
    let res;
    // เรียก API ตามสิทธิ์ของผู้ใช้งาน
    if (currentRole.value === 'nurse') {
      res = await nurseService.getProfile()
    } else if (currentRole.value === 'employee') {
      res = await employeeService.getProfile()
    } else if (currentRole.value === 'manager') {
      res = await managerService.getProfile()
    } else if (currentRole.value === 'supervisor') {
      res = await supervisorService.getProfileSupervisor()
    } else if (currentRole.value === 'admin') {
      res = await adminService.getProfileAdmin()
    } 

    if (res && res.data) {
      profileData.value = res.data
      isNewProfile.value = false
    }

  } catch (error) {
    // ถ้าระบบส่ง 404 แปลว่ายังไม่มีโปรไฟล์ในฐานข้อมูล
    if (error.response && error.response.status === 404) {
      isNewProfile.value = true
      isEditing.value = true // บังคับเปิดโหมดแก้ไขให้กรอกข้อมูล
    } else {
      console.error('Error loading profile:', error)
    }
  } finally {
    isLoading.value = false
  }
}

// ==========================================
// 2. บันทึกข้อมูล (Create หรือ Update)
// ==========================================
const saveProfile = async () => {
  isSaving.value = true
  try {
    // จัดรูปแบบ Payload ให้ตรงกับที่ Backend รับ (prename, fname, lname, phone, img)
    const payload = {
      prename: formData.value.prename,
      fname: formData.value.first_name,
      lname: formData.value.last_name,
      phone: formData.value.phone_number,
      img: formData.value.image_url || null
    }

    // เลือกว่าจะยิง API สร้างใหม่ (POST) หรืออัปเดต (PUT)
    if (isNewProfile.value) {
      if (currentRole.value === 'nurse') await nurseService.createProfile(payload)
      else if (currentRole.value === 'employee') await employeeService.createEmployeeProfile(payload)
      else if (currentRole.value === 'manager') await managerService.createManagerProfile(payload)
      else if (currentRole.value === 'supervisor') await supervisorService.createProfileSuperVisor(payload)
      else if (currentRole.value === 'admin') await adminService.createProfileAdmin(payload)
    } else {
      if (currentRole.value === 'nurse') await nurseService.updateProfile(payload)
      else if (currentRole.value === 'employee') await employeeService.updateEmployeeProfile(payload)
      else if (currentRole.value === 'manager') await managerService.updateManagerProfile(payload)
      else if (currentRole.value === 'supervisor') await supervisorService.updateProfileSuperVisor(payload)
      else if (currentRole.value === 'admin') await adminService.updateProfileAdmin(payload)
    }

    alert('บันทึกข้อมูลโปรไฟล์สำเร็จ!')
    isNewProfile.value = false
    isEditing.value = false
    await loadProfile() // โหลดข้อมูลใหม่มาแสดง
    
  } catch (error) {
    alert(error.response?.data?.message || 'เกิดข้อผิดพลาดในการบันทึกข้อมูล')
    console.error(error)
  } finally {
    isSaving.value = false
  }
}

// ==========================================
// 3. ฟังก์ชันช่วยเหลือ (Helpers)
// ==========================================
const cancelEdit = () => {
  if (isNewProfile.value) {
    alert('คุณจำเป็นต้องสร้างโปรไฟล์ก่อนใช้งานระบบอย่างสมบูรณ์')
  } else {
    isEditing.value = false
    formData.value = { ...profileData.value } // คืนค่าข้อมูลเดิม
  }
}

const getInitials = () => {
  if (profileData.value.first_name) {
    return profileData.value.first_name.substring(0, 1)
  }
  return userStore.username ? userStore.username.substring(0, 1).toUpperCase() : 'U'
}

const formatRoleName = (role) => {
  const map = { 'nurse': 'เจ้าหน้าที่พยาบาล', 'manager': 'ผู้จัดการเวรเปล', 'employee': 'พนักงานเวรเปล', 'supervisor': 'หัวหน้างาน (Supervisor)', 'admin': 'ผู้ดูแลระบบ (Admin)' }
  return map[role] || role
}

// เมื่อกดเปิดโหมดแก้ไข ให้คัดลอกข้อมูลปัจจุบ้นไปใส่ในฟอร์ม
computed(() => {
  if (isEditing.value) {
    formData.value = { ...profileData.value }
  }
})

onMounted(() => {
  loadProfile()
})
</script>

<style scoped>
@import '~/assets/css/style.css';

.content-wrapper { background-color: #ffffff; border-radius: 16px; padding: 35px; box-shadow: 0 8px 24px rgba(179, 212, 255, 0.25); margin: auto; max-width: auto; }
.header-actions { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;}
.header-actions h2 { color: #219ebc; margin: 0; }
.pastel-hr { border: 0; height: 1px; background: #caf0f8; margin-bottom: 25px; }
.section-title { color: #023047; font-size: 18px; margin-bottom: 20px; font-weight: 600; padding-left: 10px; border-left: 4px solid #38bdf8;}

/* 🌟 ส่วนแสดงโปรไฟล์ (View Mode) */
.profile-view { animation: fadeIn 0.3s ease; }
.profile-header-card { display: flex; align-items: center; gap: 25px; background: linear-gradient(to right, #f0f9ff, #e0f2fe); padding: 30px; border-radius: 16px; margin-bottom: 30px; border: 1px solid #bae6fd; }
.profile-header-card.edit-mode-card { background: #f8fafc; border: 1px dashed #cbd5e1; padding: 20px; }

.avatar-large { width: 90px; height: 90px; background: linear-gradient(135deg, #38bdf8, #0284c7); color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 40px; font-weight: bold; overflow: hidden; box-shadow: 0 4px 15px rgba(2, 132, 199, 0.3); }
.avatar-large img { width: 100%; height: 100%; object-fit: cover; }

.profile-title h3 { margin: 0 0 8px 0; font-size: 24px; color: #0f172a; }
.role-badge { background: #0284c7; color: white; padding: 5px 12px; border-radius: 20px; font-size: 13px; font-weight: 600; }
.mt-2 { margin-top: 10px; }
.text-muted { color: #64748b; font-size: 14px; margin: 0;}

.profile-details-card { background: #ffffff; padding: 20px; border-radius: 12px; border: 1px solid #e2e8f0; }
.detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
.detail-item { display: flex; flex-direction: column; gap: 5px; }
.detail-label { font-size: 13px; color: #64748b; font-weight: 600; }
.detail-value { font-size: 16px; color: #0f172a; font-weight: 500; background: #f8fafc; padding: 12px; border-radius: 8px; border: 1px solid #f1f5f9; }

.empty-state-alert { background-color: #fffbeb; color: #b45309; padding: 15px; border-radius: 8px; border: 1px solid #fde68a; margin-top: 20px; text-align: center; font-weight: 600; }

/* 🌟 ส่วนฟอร์มแก้ไข (Edit Mode) */
.profile-edit { animation: fadeIn 0.3s ease; }
.form-row { display: flex; gap: 20px; margin-bottom: 20px; }
.form-group { display: flex; flex-direction: column; }
.form-group label { font-size: 14px; font-weight: 600; color: #475569; margin-bottom: 8px; }
.required { color: #ef4444; }

.pastel-input, .pastel-select { width: 100%; padding: 12px 15px; border: 1.5px solid #cbd5e1; border-radius: 10px; font-size: 15px; outline: none; background: #ffffff; box-sizing: border-box; transition: 0.2s; }
.pastel-input:focus, .pastel-select:focus { border-color: #38bdf8; box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.2); }

.form-actions { display: flex; gap: 15px; margin-top: 30px; border-top: 1px solid #e2e8f0; padding-top: 20px; }
.btn-primary { background: linear-gradient(135deg, #8ecae6 0%, #219ebc 100%); color: white; padding: 10px 24px; border: none; border-radius: 8px; cursor: pointer; font-size: 15px; font-weight: 600; transition: transform 0.2s, box-shadow 0.2s; }
.btn-primary:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(33, 158, 188, 0.3); }
.btn-save { flex: 1; padding: 14px; font-size: 16px; }
.btn-secondary { background-color: #f1f5f9; color: #475569; border: 1px solid #cbd5e1; border-radius: 8px; cursor: pointer; font-size: 15px; font-weight: 600; padding: 14px 24px; transition: 0.2s; }
.btn-secondary:hover:not(:disabled) { background-color: #e2e8f0; }
button:disabled { opacity: 0.7; cursor: not-allowed; transform: none; }

@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

/* รองรับมือถือ */
@media (max-width: 768px) {
  .form-row { flex-direction: column; gap: 15px; margin-bottom: 15px; }
  .detail-grid { grid-template-columns: 1fr; }
  .profile-header-card { flex-direction: column; text-align: center; }
}
</style>