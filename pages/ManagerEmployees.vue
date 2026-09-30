<template>
  <div class="layout-container">
    <Navbar />

    <main class="main-content">
      <div class="content-wrapper">
        
        <div class="header-actions">
          <h2>👨‍💼 ศูนย์กลางจัดการพนักงานและจ่ายงาน</h2>
          <NuxtLink to="/CreateWork">
            <button class="btn-primary">+ สร้างแจ้งงานใหม่</button>
          </NuxtLink>
        </div>
        <hr class="pastel-hr" />

        <div v-if="isLoading" class="loading-text">กำลังโหลดข้อมูล...</div>
        
        <div v-else>
          
          <!-- 🌟 ส่วนที่ 1: สถานะเวรเปลแบบ Real-time (ช่วยให้ตัดสินใจจ่ายงานง่ายขึ้น) -->
          <h3 class="section-title">👥 สถานะพนักงานเวรเปล ณ ปัจจุบัน</h3>
          <div class="employee-status-grid">
            <div 
              v-for="emp in employeeStatuses" 
              :key="emp.user_id" 
              :class="['emp-card', emp.activeCount === 0 ? 'free' : 'busy']"
            >
              <div class="emp-avatar">{{ emp.first_name.substring(0, 1) }}</div>
              <div class="emp-info">
                <h4>{{ emp.first_name }} {{ emp.last_name }}</h4>
                <p v-if="emp.activeCount === 0" class="status-text text-success">✅ ว่าง (พร้อมรับงาน)</p>
                <p v-else class="status-text text-warning">⏳ ติดงานอยู่ ({{ emp.activeCount }} งาน)</p>
              </div>
            </div>
            <div v-if="employeeStatuses.length === 0" class="text-muted">ไม่พบข้อมูลพนักงานเวรเปล</div>
          </div>

          <!-- 🌟 ส่วนที่ 2: ตารางแสดงเฉพาะงานที่กำลัง Active (รอดำเนินการ, รับงาน, กำลังทำ) -->
          <h3 class="section-title" style="margin-top: 30px;">📋 รายการงานที่ต้องจัดการ (Active Works)</h3>
          
          <div class="table-responsive">
            <table class="pastel-table">
              <thead>
                <tr>
                  <th width="15%">เวลาแจ้ง / ผู้แจ้ง</th>
                  <th width="20%">หัวข้อผู้ป่วย/งาน</th>
                  <th width="25%">การเดินทาง / อุปกรณ์</th>
                  <th width="10%">สถานะ</th>
                  <th width="20%">มอบหมายให้ (เวรเปล)</th>
                  <th width="10%">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="work in activeWorks" :key="work.work_id">
                  
                  <!-- เวลา และ ผู้แจ้ง -->
                  <td>
                    <div class="text-sm text-muted" style="margin-bottom: 4px;">⏰ {{ formatDate(work.created_at) }}</div>
                    <strong>{{ work.creator_username || work.creator_first_name || 'ไม่ทราบชื่อ' }}</strong>
                    <div class="text-sm text-muted">({{ formatRoleName(work.creator_role) }})</div>
                  </td>

                  <!-- หัวข้อ และ รายละเอียด -->
                  <td class="work-title">
                    <strong class="title-text">{{ work.title }}</strong>
                    <div class="work-desc" v-if="work.description">📝 {{ work.description }}</div>
                  </td>

                  <!-- สถานที่ เวลา และรถเข็น -->
                  <td>
                    <div class="route-info">
                      <span class="route-label from">จาก:</span> {{ work.origin || '-' }} <br>
                      <span class="route-label to">ไป:</span> {{ work.destination || '-' }}
                    </div>
                    <div class="work-tags">
                      <span class="tag tag-time">⏰ {{ work.work_time ? work.work_time.substring(0, 5) : 'ไม่ระบุ' }}</span>
                      <span class="tag tag-equip">🦽 {{ work.equipment_type || '-' }}</span>
                    </div>
                  </td>

                  <!-- สถานะ -->
                  <td>
                    <span :class="['status-badge', `status-${work.status}`]">
                      {{ formatStatus(work.status) }}
                    </span>
                  </td>

                  <!-- มอบหมายให้ (เวรเปล) -->
                  <td>
                    <div class="assign-action">
                      <select class="pastel-select" v-model="selectedEmployees[work.work_id]" style="margin-bottom: 5px;">
                        <option value="" disabled selected>-- เลือกพนักงาน --</option>
                        <option v-for="emp in employeesList" :key="emp.user_id" :value="emp.user_id">
                          {{ emp.first_name }} {{ emp.last_name }} 
                          {{ getEmpActiveCount(emp.user_id) > 0 ? `(ติดงาน ${getEmpActiveCount(emp.user_id)})` : '(ว่าง)' }}
                        </option>
                      </select>
                      <button 
                        class="btn-assign" 
                        @click="handleAssign(work.work_id)"
                        :disabled="!selectedEmployees[work.work_id] || selectedEmployees[work.work_id] === work.employee_id"
                      >
                        {{ work.employee_id ? 'เปลี่ยนคน' : 'จ่ายงาน' }}
                      </button>
                    </div>
                  </td>
                  
                  <!-- จัดการ (ยกเลิกงาน) -->
                  <td>
                    <button class="btn-danger" @click="openCancelModal(work.work_id)">
                      🗑️ ยกเลิก
                    </button>
                  </td>
                  
                </tr>
                <tr v-if="activeWorks.length === 0">
                  <td colspan="6" class="text-center">เย้! ไม่มีงานค้างในระบบ ทุกงานถูกจัดการเรียบร้อยแล้ว</td>
                </tr>
              </tbody>
            </table>
          </div>

        </div>

      </div>
    </main>
    
    <!-- 🌟 Modal สำหรับยกเลิกงาน -->
    <div v-if="showCancelModal" class="modal-overlay">
      <div class="modal-content">
        <h3>ระบุเหตุผลการยกเลิกงาน</h3>
        <select v-model="cancelForm.reasonSelect" class="pastel-select" style="margin-bottom: 10px;">
          <option value="" disabled>-- เลือกเหตุผล --</option>
          <option value="รอนานเกินไป">รอนานเกินไป</option>
          <option value="ผู้ป่วยกลับบ้านแล้ว">ผู้ป่วยกลับบ้านแล้ว</option>
          <option value="แจ้งงานซ้ำ">แจ้งงานซ้ำ</option>
          <option value="เลื่อนนัด / เลื่อนการตรวจ">เลื่อนนัด / เลื่อนการตรวจ</option>
          <option value="ผู้ป่วยไม่พร้อมสำหรับการเคลื่อนย้าย">ผู้ป่วยไม่พร้อมสำหรับการเคลื่อนย้าย</option>
          <option value="อื่นๆ">อื่นๆ (ระบุ)</option>
        </select>
        
        <input 
          v-if="cancelForm.reasonSelect === 'อื่นๆ'" 
          v-model="cancelForm.otherReason" 
          type="text" 
          class="pastel-input" 
          placeholder="พิมพ์เหตุผลเพิ่มเติม..." 
        />
        
        <div class="modal-actions" style="margin-top: 15px;">
          <button class="btn-danger" @click="confirmCancel">ยืนยันการยกเลิก</button>
          <button class="btn-secondary" @click="showCancelModal = false">ปิด</button>
        </div>
      </div>
    </div>
    
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useManagerService } from '~/composables/useManagerService'
import { useAdminService } from '~/composables/useAdminService'

const managerService = useManagerService()
const adminService = useAdminService()

const currentRole = computed(() => userStore.role ? userStore.role.toLowerCase() : '')

const isLoading = ref(true)
const allWorks = ref([])
const employeesList = ref([])
const selectedEmployees = ref({})

const showCancelModal = ref(false)
const cancelForm = ref({ workId: null, reasonSelect: '', otherReason: '' })

// 1. โหลดข้อมูล
const loadData = async () => {
  isLoading.value = true
  try {
    const [worksRes, empRes] = await Promise.all([
      managerService.getWorks(),
      managerService.getEmployee()
    ])
    
    allWorks.value = worksRes.data || []
    employeesList.value = empRes.data || []

    // ตั้งค่า Dropdown ให้ตรงกับคนที่มีงานอยู่แล้ว
    allWorks.value.forEach(work => {
      if (work.employee_id) {
        selectedEmployees.value[work.work_id] = work.employee_id
      }
    })
  } catch (error) {
    console.error('Error loading data:', error)
  } finally {
    isLoading.value = false
  }
}

// 2. Computed กรองเฉพาะงานที่ Active (รอดำเนินการ, รับงาน, กำลังทำ)
// 🌟 ตัด completed และ cancelled ออก เพื่อให้หน้านี้คลีนที่สุด
const activeWorks = computed(() => {
  return allWorks.value.filter(w => w.status !== 'completed' && w.status !== 'cancelled')
})

// 3. Computed คำนวณสถานะเวรเปลว่าว่างหรือติดงานกี่งาน
const employeeStatuses = computed(() => {
  return employeesList.value.map(emp => {
    // นับงานของพนักงานคนนี้ที่สถานะยังไม่เสร็จ
    const activeCount = activeWorks.value.filter(w => w.employee_id === emp.user_id).length
    return { ...emp, activeCount }
  })
})

const getEmpActiveCount = (empId) => {
  return activeWorks.value.filter(w => w.employee_id === empId).length
}

// 4. ฟังก์ชันจัดการงาน (จ่ายงาน / ยกเลิก)
const handleAssign = async (workId) => {
  const employeeId = selectedEmployees.value[workId]
  if (!employeeId) return
  if (!confirm('ยืนยันการจ่ายงานให้พนักงานคนนี้?')) return

  try {
    await managerService.assignWork(workId, employeeId)
    alert('จ่ายงานสำเร็จ!')
    loadData() 
  } catch (error) {
    alert(error.response?.data?.message || 'เกิดข้อผิดพลาดในการจ่ายงาน')
  }
}

const openCancelModal = (workId) => {
  cancelForm.value = { workId, reasonSelect: '', otherReason: '' }
  showCancelModal.value = true
}

const confirmCancel = async () => {
  if (!cancelForm.value.reasonSelect) return alert('กรุณาเลือกเหตุผลการยกเลิก')
  
  const finalReason = cancelForm.value.reasonSelect === 'อื่นๆ' 
    ? `อื่นๆ: ${cancelForm.value.otherReason}` 
    : cancelForm.value.reasonSelect

  try {
    await managerService.cancelWork(cancelForm.value.workId, { reason: finalReason })
    alert('ยกเลิกงานสำเร็จพร้อมบันทึกเหตุผล')
    showCancelModal.value = false
    loadData()
  } catch (error) {
    alert(error.response?.data?.message || 'ไม่สามารถยกเลิกงานได้')
  }
}

// 5. Format ข้อมูล
const formatRoleName = (role) => {
  const map = { 'nurse': 'พยาบาล', 'manager': 'ผู้จัดการ', 'employee': 'พนักงานเวรเปล', 'admin': 'ผู้ดูแลระบบ' }
  return map[role] || role
}

const formatStatus = (status) => {
  const map = { 'pending': 'รอจ่ายงาน', 'accepted': 'รับงานแล้ว', 'in_progress': 'กำลังดำเนินการ' }
  return map[status] || status
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  return new Date(dateString).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) + ' น.'
}

onMounted(() => loadData())
</script>

<style scoped>
@import '~/assets/css/style.css';

.content-wrapper { background-color: #ffffff; border-radius: 16px; padding: 30px; box-shadow: 0 8px 24px rgba(179, 212, 255, 0.25); margin: auto; }
.header-actions { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;}
.header-actions h2 { color: #219ebc; margin: 0; }
.pastel-hr { border: 0; height: 1px; background: #caf0f8; margin-bottom: 25px; }
.section-title { color: #023047; font-size: 18px; margin-bottom: 15px; font-weight: 600; padding-left: 10px; border-left: 4px solid #38bdf8;}

/* 🌟 สถานะพนักงานแบบการ์ด */
.employee-status-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 15px;
  margin-bottom: 20px;
}
.emp-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 15px;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  transition: transform 0.2s;
}
.emp-card:hover { transform: translateY(-3px); box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
.emp-card.free { border-color: #bbf7d0; background: #f0fdf4; }
.emp-card.busy { border-color: #fef08a; background: #fefce8; }

.emp-avatar {
  width: 40px; height: 40px;
  background: #0284c7; color: white;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 18px; font-weight: bold;
}
.emp-card.free .emp-avatar { background: #16a34a; }
.emp-card.busy .emp-avatar { background: #ca8a04; }

.emp-info h4 { margin: 0 0 2px 0; font-size: 14px; color: #0f172a; }
.status-text { margin: 0; font-size: 12px; font-weight: 600; }
.text-success { color: #16a34a; }
.text-warning { color: #ca8a04; }

/* 🌟 ตาราง */
.title-text { font-size: 15px; color: #023047; display: block; }
.work-desc { font-size: 12px; color: #64748b; margin-top: 4px; }
.route-info { font-size: 13px; color: #334155; margin-bottom: 8px; line-height: 1.5; }
.route-label { font-weight: 600; }
.route-label.from { color: #0284c7; }
.route-label.to { color: #ea580c; }
.work-tags { display: flex; gap: 8px; flex-wrap: wrap; }
.tag { padding: 3px 8px; border-radius: 6px; font-size: 11px; font-weight: 600; }
.tag-time { background-color: #e0f2fe; color: #0369a1; }
.tag-equip { background-color: #fef08a; color: #854d0e; }

.assign-action { display: flex; flex-direction: column; gap: 6px; }
.pastel-select { padding: 8px; border: 1.5px solid #caf0f8; border-radius: 8px; font-size: 13px; outline: none; background: #f7fcff; width: 100%; box-sizing: border-box; }
.pastel-select:focus { border-color: #8ecae6; }
.btn-assign { background-color: #219ebc; color: white; border: none; padding: 8px 12px; border-radius: 8px; font-size: 13px; cursor: pointer; transition: 0.2s; width: 100%; font-weight: 600;}
.btn-assign:hover:not(:disabled) { background-color: #023047; }
.btn-assign:disabled { background-color: #cbd5e1; cursor: not-allowed; }
.text-sm { font-size: 12px; }

.table-responsive { overflow-x: auto; }
.pastel-table { width: 100%; border-collapse: collapse; text-align: left; }
.pastel-table th { background-color: #f7fcff; color: #023047; padding: 12px 15px; font-weight: 600; border-bottom: 2px solid #8ecae6; }
.pastel-table td { padding: 12px 15px; border-bottom: 1px solid #e2e8f0; color: #334155; vertical-align: middle; }
.pastel-table tbody tr:hover { background-color: #f0f9ff; }
.text-center { text-align: center; color: #64748b; padding: 30px !important; }

.status-badge { padding: 5px 12px; border-radius: 20px; font-size: 13px; font-weight: 500; }
.status-pending { background-color: #fff3cd; color: #856404; }
.status-accepted { background-color: #cce5ff; color: #004085; }
.status-in_progress { background-color: #fef08a; color: #854d0e; }

.btn-primary { background: linear-gradient(135deg, #8ecae6 0%, #219ebc 100%); color: white; padding: 10px 20px; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; }
.btn-danger { background-color: #fee2e2; color: #ef4444; border: 1px solid #fca5a5; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 13px; transition: 0.2s; width: 100%; font-weight: 600;}
.btn-danger:hover { background-color: #fecaca; }

/* 🌟 สไตล์สำหรับ Modal */
.modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(15, 23, 42, 0.4); backdrop-filter: blur(4px); display: flex; justify-content: center; align-items: center; z-index: 1000; }
.modal-content { background: #ffffff; padding: 30px; border-radius: 16px; width: 400px; box-shadow: 0 10px 25px rgba(179, 212, 255, 0.5); }
.modal-content h3 { color: #219ebc; margin-top: 0; margin-bottom: 20px; }
.pastel-input { width: 100%; padding: 10px; border: 1.5px solid #caf0f8; border-radius: 8px; font-size: 14px; outline: none; background: #f7fcff; box-sizing: border-box;}
.pastel-input:focus { border-color: #8ecae6; }
.modal-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 10px; }
.btn-secondary { background-color: #f1f5f9; color: #475569; border: 1px solid #cbd5e1; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 13px; transition: 0.2s; font-weight: 600;}
.btn-secondary:hover { background-color: #e2e8f0; }
</style>