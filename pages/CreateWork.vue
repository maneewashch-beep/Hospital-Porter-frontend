<template>
  <div class="layout-container">
    <Navbar />

    <main class="main-content">
      <div class="create-work-container">
        <div class="form-header">
          <h2>ระบบแจ้งงานใหม่</h2>
          <p>กรอกรายละเอียดเพื่อแจ้งงานให้พนักงานเวรเปลรับทราบ</p>
        </div>
        
        <form @submit.prevent="handleSubmit" class="pastel-form">
          
          <div class="form-group">
            <label for="title">หัวข้อผู้ป่วย/งาน <span class="required">*</span></label>
            <input 
              type="text" 
              id="title" 
              v-model="form.title" 
              required 
              placeholder="เช่น รับผู้ป่วยเตียง 3" 
              class="pastel-input"
            />
          </div>

          <!-- 🌟 ส่วนที่เพิ่มใหม่: สถานที่ต้นทาง -->
          <div class="form-group">
            <label for="origin">สถานที่ต้นทาง <span class="required">*</span></label>
            <input 
              type="text" 
              id="origin" 
              v-model="form.origin" 
              required 
              placeholder="เช่น แผนกอายุรกรรมชาย, ER" 
              class="pastel-input"
            />
          </div>

          <!-- 🌟 ส่วนที่เพิ่มใหม่: สถานที่ปลายทาง -->
          <div class="form-group">
            <label for="destination">สถานที่ปลายทาง <span class="required">*</span></label>
            <input 
              type="text" 
              id="destination" 
              v-model="form.destination" 
              required 
              placeholder="เช่น ห้อง X-Ray, ตึกผู้ป่วยนอก" 
              class="pastel-input"
            />
          </div>

          <!-- 🌟 ส่วนที่เพิ่มใหม่: ประเภทรถเข็น (Dropdown) -->
          <div class="form-group">
            <label for="equipment_type">ประเภทรถเข็นเวรเปล <span class="required">*</span></label>
            <select 
              id="equipment_type" 
              v-model="form.equipment_type" 
              required 
              class="pastel-input"
            >
              <option value="" disabled selected>-- เลือกประเภทรถเข็น --</option>
              <option value="เปลนั่ง">เปลนั่ง (Wheelchair)</option>
              <option value="เปลนอน">เปลนอน (Stretcher)</option>
            </select>
          </div>

          <div class="form-row">
            <!-- วันที่ปฏิบัติงาน -->
            <div class="form-group half-width">
              <label for="work_date">วันที่ปฏิบัติงาน <span class="required">*</span></label>
              <input 
                type="date" 
                id="work_date" 
                v-model="form.work_date" 
                required 
                class="pastel-input"
              />
            </div>

            <!-- 🌟 ส่วนที่เพิ่มใหม่: เวลา -->
            <div class="form-group half-width">
              <label for="work_time">เวลา (หากไม่ระบุจะใช้เวลาปัจจุบัน)</label>
              <input 
                type="time" 
                id="work_time" 
                v-model="form.work_time" 
                class="pastel-input"
              />
            </div>
          </div>

          <div class="form-group">
            <label for="description">รายละเอียดเพิ่มเติม</label>
            <textarea 
              id="description" 
              v-model="form.description" 
              rows="3" 
              placeholder="ระบุรายละเอียด ข้อควรระวัง หรืออุปกรณ์ที่ต้องเตรียม (ถ้ามี)" 
              class="pastel-input"
            ></textarea>
          </div>

          <div class="form-actions">
            <button type="submit" class="btn-submit" :disabled="isLoading">
              {{ isLoading ? 'กำลังบันทึกข้อมูล...' : 'บันทึกแจ้งงาน' }}
            </button>
            <button type="button" class="btn-cancel" @click="goBack" :disabled="isLoading">
              ยกเลิก
            </button>
          </div>

        </form>

      </div>
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '~/composables/UserStore'
import { useNurseService } from '~/composables/useNurseService'
import { useManagerService } from '~/composables/useManagerService' 
import { useAdminService } from '~/composables/useAdminService'

const router = useRouter()
const userStore = useUserStore()
const nurseService = useNurseService() 
const managerService = useManagerService() // 🌟 2. ประกาศตัวแปร
const adminService = useAdminService()

const isLoading = ref(false)

const form = ref({
  title: '',
  origin: '',            
  destination: '',       
  equipment_type: '',    
  work_date: new Date().toISOString().split('T')[0],
  work_time: '',         
  description: ''
})

const handleSubmit = async () => {
  isLoading.value = true
  try {
    const payload = { ...form.value }

    if (!payload.work_time) {
      const now = new Date()
      payload.work_time = now.toTimeString().split(' ')[0].substring(0, 5)
    }

    const role = userStore.role ? userStore.role.toLowerCase() : ''
    
    if (role === 'manager') {
      await managerService.createWorks(payload)
    } else if (role === 'admin'){
      await adminService.createWork(payload)
    } else {
      await nurseService.createWorks(payload)
    }

    alert('สร้างรายการแจ้งงานสำเร็จ!')
    
    if (role === 'manager') {
      router.push('/DailyWorks')
    } else if (role === 'admin') {
      router.push('/DailyWorks')
    } else {
      router.push('/DailyWorks')
    }
    
  } catch (error) {
    alert(error.response?.data?.message || 'เกิดข้อผิดพลาดในการสร้างงาน')
    console.error(error)
  } finally {
    isLoading.value = false
  }
}

const goBack = () => {
  router.back() 
}
</script>

<style scoped>
@import '~/assets/css/style.css';

/* 🌟 คลุมโทนสีฟ้าพาสเทลสดใส 🌟 */
.create-work-container {
  background-color: #ffffff;
  border-radius: 16px;
  padding: 35px;
  box-shadow: 0 8px 24px rgba(179, 212, 255, 0.25);
  max-width: auto; /* จำกัดความกว้างฟอร์มให้อ่านง่าย */
  margin: auto;
}

.form-header {
  text-align: center;
  margin-bottom: 25px;
}

.form-header h2 {
  color: #219ebc;
  margin-bottom: 8px;
}

.form-header p {
  color: #7b9eb0;
  font-size: 16px;
}

.pastel-form .form-group {
  margin-bottom: 18px;
  display: flex;
  flex-direction: column;
}

/* 🌟 จัดแถวสำหรับวันที่และเวลาให้อยู่บรรทัดเดียวกัน */
.form-row {
  display: flex;
  gap: 15px;
}
.half-width {
  flex: 1;
}

.pastel-form label {
  font-weight: 600;
  color: #023047;
  margin-bottom: 8px;
  font-size: 15px;
}

.required {
  color: #fb8500;
}

.pastel-input {
  padding: 12px 16px;
  border: 1.5px solid #caf0f8;
  border-radius: 10px;
  font-size: 15px;
  color: #333;
  background-color: #f7fcff;
  transition: all 0.3s ease;
  font-family: inherit;
  width: 100%;
  box-sizing: border-box;
}

.pastel-input:focus {
  outline: none;
  border-color: #8ecae6;
  background-color: #ffffff;
  box-shadow: 0 0 0 3px rgba(142, 202, 230, 0.3);
}

.pastel-input::placeholder {
  color: #b0c4de;
}

.form-actions {
  display: flex;
  gap: 15px;
  margin-top: 25px;
}

.btn-submit {
  flex: 1;
  background: linear-gradient(135deg, #8ecae6 0%, #219ebc 100%);
  color: white;
  padding: 12px;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  box-shadow: 0 4px 12px rgba(33, 158, 188, 0.3);
}

.btn-submit:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(33, 158, 188, 0.4);
}

.btn-submit:disabled {
  background: #d3e2e8;
  cursor: not-allowed;
  box-shadow: none;
  transform: none;
}

.btn-cancel {
  flex: 1;
  background-color: #f1f5f9;
  color: #64748b;
  padding: 12px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-cancel:hover:not(:disabled) {
  background-color: #e2e8f0;
  color: #475569;
}
</style>