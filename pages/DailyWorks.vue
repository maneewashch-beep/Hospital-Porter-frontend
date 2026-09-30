<template>
  <div class="layout-container">
    <Navbar />
    <main class="main-content">
      <div class="content-wrapper">
        
        <div class="header-actions">
          <h2>รายการงานประจำวัน ({{ formatRoleName(currentRole) }})</h2>
          <!-- 🌟 ซ่อนปุ่มสร้างงานถ้าเป็นเวรเปล (Employee) -->
          <NuxtLink to="/CreateWork" v-if="currentRole === 'nurse' || currentRole === 'manager' || currentRole === 'admin'">
            <button class="btn-primary">+ สร้างแจ้งงานใหม่</button>
          </NuxtLink>
        </div>
        <hr class="pastel-hr" />

        <div v-if="isLoading" class="loading-text">กำลังโหลดข้อมูล...</div>
        
        <div class="table-responsive" v-else>
          <table class="pastel-table">
            <thead>
              <tr>
                <th width="15%">{{ currentRole === 'nurse' ? 'เวลาแจ้ง' : 'เวลาแจ้ง / ผู้แจ้ง' }}</th>                
                <th width="20%">หัวข้อผู้ป่วย/งาน</th>
                <th width="25%">การเดินทาง / อุปกรณ์</th>
                <th width="10%">สถานะ</th>
                <!-- 🌟 ซ่อนคอลัมน์ผู้รับผิดชอบ ถ้าเป็นเวรเปลดูเอง -->
                <th width="15%" v-if="currentRole !== 'employee'">ผู้รับผิดชอบ</th>
                <th width="15%">จัดการ / อัปเดต</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="work in works" :key="work.work_id">
                
                <!-- 1. เวลา และ ผู้แจ้ง (ทุกคนเห็นเหมือนกัน) -->
                <td>
                <div class="text-sm text-muted" :style="currentRole !== 'nurse' ? 'margin-bottom: 4px;' : ''">
                    ⏰ {{ formatDate(work.created_at) }}
                </div>
                
                <!-- 🌟 ซ่อนชื่อและตำแหน่งถ้า Role เป็นพยาบาล (Nurse) -->
                <template v-if="currentRole !== 'nurse'">
                    <strong>{{ work.creator_username || work.creator_first_name || 'ไม่ทราบชื่อ' }}</strong>
                    <div class="text-sm text-muted">({{ formatRoleName(work.creator_role) }})</div>
                </template>
                </td>

                <!-- 2. หัวข้อ และ รายละเอียด (ทุกคนเห็นเหมือนกัน) -->
                <td class="work-title">
                  <strong class="title-text">{{ work.title }}</strong>
                  <div class="work-desc" v-if="work.description">📝 {{ work.description }}</div>
                </td>

                <!-- 3. สถานที่ เวลา และรถเข็น (ทุกคนเห็นเหมือนกัน) -->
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

                <!-- 4. สถานะ (ทุกคนเห็นเหมือนกัน) -->
                <td>
                  <span :class="['status-badge', `status-${work.status}`]">
                    {{ formatStatus(work.status) }}
                  </span>
                </td>

                <!-- 5. ผู้รับผิดชอบ / จ่ายงาน (เฉพาะ Nurse และ Manager) -->
                <td v-if="currentRole !== 'employee'">
                  <!-- ถ้าเป็น Manager จะเห็น Dropdown สำหรับจ่ายงาน -->
                  <div v-if="currentRole === 'manager' && work.status !== 'completed' && work.status !== 'cancelled'" class="assign-action">
                    <select class="pastel-select" v-model="selectedEmployees[work.work_id]" style="margin-bottom: 5px;">
                      <option value="" disabled selected>-- เลือกพนักงาน --</option>
                      <option v-for="emp in employeesList" :key="emp.user_id" :value="emp.user_id">
                        {{ emp.first_name }} {{ emp.last_name }}
                      </option>
                    </select>
                    <button class="btn-assign" @click="handleAssign(work.work_id)" :disabled="!selectedEmployees[work.work_id] || selectedEmployees[work.work_id] === work.employee_id">
                      {{ work.employee_id ? 'เปลี่ยนคน' : 'จ่ายงาน' }}
                    </button>
                  </div>
                  <!-- ถ้าเป็น Nurse หรือ Manager (ดูงานที่เสร็จแล้ว) จะเห็นแค่ชื่อคนรับงาน -->
                  <div v-else class="emp-name text-muted">
                    <span v-if="work.employee_first_name">✅ {{ work.employee_first_name }} {{ work.employee_last_name }}</span>
                    <span v-else>รอจ่ายงาน</span>
                  </div>
                </td>
                
                <!-- 6. จัดการงาน / อัปเดตสถานะ -->
                <td>
                  <!-- 🟢 สำหรับเวรเปล (Employee): ปุ่มรับงาน/อัปเดตงาน -->
                  <div v-if="currentRole === 'employee'">
                    <button v-if="work.status === 'pending'" class="btn-action btn-accept" @click="handleEmployeeStatus(work.work_id, 'accepted')">รับงาน</button>
                    <button v-else-if="work.status === 'accepted'" class="btn-action btn-progress" @click="handleEmployeeStatus(work.work_id, 'in_progress')">เริ่มดำเนินการ</button>
                    <button v-else-if="work.status === 'in_progress'" class="btn-action btn-complete" @click="handleEmployeeStatus(work.work_id, 'completed')">เสร็จสิ้นงาน</button>
                    <span v-else class="text-muted text-sm">
                      <span v-if="work.status === 'completed'">✅ จบงานแล้ว</span>
                      <span v-else-if="work.status === 'cancelled'">❌ ถูกยกเลิก</span>
                    </span>
                  </div>

                  <!-- 🔵 สำหรับพยาบาล (Nurse): ปุ่มแก้ไข/ยกเลิก (เฉพาะงานที่ยังไม่จ่าย) -->
                  <div v-else-if="currentRole === 'nurse'">
                    <div v-if="!work.employee_first_name && work.status !== 'cancelled'" class="action-buttons">
                      <button class="btn-warning" @click="openEditModal(work)">✏️ แก้ไข</button>
                      <button class="btn-danger" @click="openCancelModal(work.work_id)">🗑️ ยกเลิก</button>
                    </div>
                    <div v-else class="text-muted" style="font-size: 13px;">
                      <span v-if="work.status === 'cancelled'"><span style="color: #ef4444; font-weight: 500;">ยกเลิกแล้ว</span><br><small>({{ work.cancel_reason || '-' }})</small></span>
                      <span v-else>จ่ายงานแล้ว (แก้ไม่ได้)</span>
                    </div>
                  </div>

                  <!-- 🟣 สำหรับผู้จัดการ (Manager): ปุ่มยกเลิกงาน (ทำได้ตลอดถ้ายังไม่เสร็จ) -->
                  <div v-else-if="currentRole === 'manager'">
                    <button v-if="work.status !== 'completed' && work.status !== 'cancelled'" class="btn-danger" @click="openCancelModal(work.work_id)">🗑️ ยกเลิก</button>
                    <div v-else-if="work.status === 'cancelled'" class="text-muted" style="font-size: 13px;">
                      <span style="color: #ef4444; font-weight: 500;">ยกเลิกแล้ว</span><br><small>({{ work.cancel_reason || '-' }})</small>
                    </div>
                    <span v-else class="text-muted text-sm">จบงานแล้ว</span>
                  </div>
                </td>

              </tr>
              <tr v-if="works.length === 0">
                <td :colspan="currentRole === 'employee' ? 5 : 6" class="text-center">เย้! ไม่มีงานในระบบ</td>
              </tr>
            </tbody>
          </table>
        </div>

      </div>
    </main>

    <!-- ========================================== -->
    <!-- 🌟 Modal แก้ไขรายละเอียดงาน (เฉพาะ Nurse) -->
    <!-- ========================================== -->
    <div v-if="showEditModal && currentRole === 'nurse'" class="modal-overlay">
      <div class="modal-content" style="width: 550px;">
        <h3>✏️ แก้ไขรายละเอียดงาน</h3>
        
        <label class="input-label">หัวข้อผู้ป่วย/งาน <span style="color:red">*</span></label>
        <input v-model="editForm.title" type="text" class="pastel-input" />
        
        <div style="display: flex; gap: 15px;">
          <div style="flex: 1;">
            <label class="input-label">สถานที่ต้นทาง <span style="color:red">*</span></label>
            <input v-model="editForm.origin" type="text" class="pastel-input" />
          </div>
          <div style="flex: 1;">
            <label class="input-label">สถานที่ปลายทาง <span style="color:red">*</span></label>
            <input v-model="editForm.destination" type="text" class="pastel-input" />
          </div>
        </div>

        <div style="display: flex; gap: 15px;">
          <div style="flex: 1;">
            <label class="input-label">ประเภทรถเข็น <span style="color:red">*</span></label>
            <select v-model="editForm.equipment_type" class="pastel-select">
              <option value="เปลนั่ง">เปลนั่ง (Wheelchair)</option>
              <option value="เปลนอน">เปลนอน (Stretcher)</option>
            </select>
          </div>
          <div style="flex: 1;">
            <label class="input-label">เวลาปฏิบัติงาน</label>
            <input v-model="editForm.work_time" type="time" class="pastel-input" />
          </div>
        </div>
        
        <label class="input-label">รายละเอียดเพิ่มเติม</label>
        <textarea v-model="editForm.description" class="pastel-input" rows="2"></textarea>
        <label class="input-label">วันที่ปฏิบัติงาน <span style="color:red">*</span></label>
        <input v-model="editForm.work_date" type="date" class="pastel-input" />
        
        <div class="modal-actions mt-3">
          <button class="btn-warning" @click="handleEditSubmit">บันทึกการแก้ไข</button>
          <button class="btn-secondary" @click="showEditModal = false">ปิด</button>
        </div>
      </div>
    </div>

    <!-- ========================================== -->
    <!-- 🌟 Modal ยกเลิกงาน (สำหรับ Nurse และ Manager) -->
    <!-- ========================================== -->
    <div v-if="showCancelModal" class="modal-overlay">
      <div class="modal-content">
        <h3>ระบุเหตุผลการยกเลิกงาน</h3>
        <select v-model="cancelForm.reasonSelect" class="pastel-select">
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
        
        <div class="modal-actions mt-3">
          <button class="btn-danger" @click="handleCancelSubmit">ยืนยันการยกเลิก</button>
          <button class="btn-secondary" @click="showCancelModal = false">ปิด</button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useUserStore } from '~/composables/UserStore'
import { useNurseService } from '~/composables/useNurseService'
import { useManagerService } from '~/composables/useManagerService'
import { useEmployeeService } from '~/composables/useEmployeeService'
import { useAdminService } from '~/composables/useAdminService'

// เรียกใช้งาน Service ของทุก Role
const userStore = useUserStore()
const nurseService = useNurseService()
const managerService = useManagerService()
const employeeService = useEmployeeService()
const adminService = useAdminService()

// ดึง Role ปัจจุบันมาใช้
const currentRole = computed(() => {
  return userStore.role ? userStore.role.toLowerCase() : ''
})

// State หลักของตาราง
const works = ref([])
const employeesList = ref([]) // สำหรับ Manager เลือกเวรเปล
const selectedEmployees = ref({}) // สำหรับ Manager
const isLoading = ref(true)

// State สำหรับ Modals
const showCancelModal = ref(false)
const cancelForm = ref({ workId: null, reasonSelect: '', otherReason: '' })

const showEditModal = ref(false)
const editForm = ref({ workId: null, title: '', description: '', work_date: '', origin: '', destination: '', equipment_type: '', work_time: '' })

// =======================================
// 1. ฟังก์ชันโหลดข้อมูล (แยกตาม Role)
// =======================================
const loadData = async () => {
  isLoading.value = true
  try {
    if (currentRole.value === 'nurse') {
      const res = await nurseService.getWorks()
      works.value = res.data || []
    } 
    else if (currentRole.value === 'manager') {
      const [worksRes, empRes] = await Promise.all([
        managerService.getWorks(),
        managerService.getEmployee()
      ])
      works.value = worksRes.data || []
      employeesList.value = empRes.data || []
      
      // ตั้งค่าเริ่มต้นของ Dropdown ให้ Manager
      works.value.forEach(work => {
        if (work.employee_id) selectedEmployees.value[work.work_id] = work.employee_id
      })
    } 
    else if (currentRole.value === 'employee') {
      const res = await employeeService.getEmployeeWorks()
      works.value = res.data || []
    } else {
      const res = await adminService.getWorks()
      works.value = res.data
    }
  } catch (error) {
    console.error('Error loading data:', error)
  } finally {
    isLoading.value = false
  }
}

// =======================================
// 2. ฟังก์ชันเฉพาะของแต่ละ Role
// =======================================

// 🟠 [Manager] อัปเดตพนักงานเวรเปล
const handleAssign = async (workId) => {
  const employeeId = selectedEmployees.value[workId]
  if (!employeeId) return
  if (!confirm('ยืนยันการจ่ายงานให้พนักงานคนนี้?')) return
  try {
    await managerService.assignWork(workId, employeeId)
    alert('จ่ายงานสำเร็จ!')
    loadData()
  } catch (error) { alert(error.response?.data?.message || 'เกิดข้อผิดพลาด') }
}

// 🟢 [Employee] อัปเดตสถานะงาน
const handleEmployeeStatus = async (workId, newStatus) => {
  const msgs = { 'accepted': 'รับงาน', 'in_progress': 'เริ่มดำเนินการ', 'completed': 'เสร็จสิ้น' }
  if (!confirm(`คุณต้องการ "${msgs[newStatus]}" งานนี้ใช่หรือไม่?`)) return
  try {
    await employeeService.updateEmployeeWorkStatus(workId, newStatus)
    loadData()
  } catch (error) { alert('อัปเดตสถานะไม่สำเร็จ') }
}

// 🔵 [Nurse] เปิดฟอร์มแก้ไข
const openEditModal = (work) => {
  let formattedDate = ''
  if (work.work_date) formattedDate = new Date(work.work_date).toLocaleDateString('en-CA')
  editForm.value = { ...work, work_date: formattedDate, work_time: work.work_time ? work.work_time.substring(0,5) : '' }
  showEditModal.value = true
}

// 🔵 [Nurse] ยืนยันการแก้ไข
const handleEditSubmit = async () => {
  try {
    let finalTime = editForm.value.work_time || new Date().toTimeString().split(' ')[0].substring(0, 5)
    await nurseService.updateWork(editForm.value.work_id, { ...editForm.value, work_time: finalTime })
    alert('บันทึกการแก้ไขข้อมูลสำเร็จ')
    showEditModal.value = false
    loadData()
  } catch (error) { alert('ไม่สามารถแก้ไขได้') }
}

// 🔵 + 🟣 [Nurse & Manager] การยกเลิกงาน
const openCancelModal = (workId) => {
  cancelForm.value = { workId, reasonSelect: '', otherReason: '' }
  showCancelModal.value = true
}

const handleCancelSubmit = async () => {
  if (!cancelForm.value.reasonSelect) return alert('กรุณาเลือกเหตุผลการยกเลิก')
  const finalReason = cancelForm.value.reasonSelect === 'อื่นๆ' ? `อื่นๆ: ${cancelForm.value.otherReason}` : cancelForm.value.reasonSelect
  
  try {
    // เช็ค Role ว่าจะยิง API เส้นไหน
    if (currentRole.value === 'nurse') await nurseService.cancelWork(cancelForm.value.workId, { reason: finalReason })
    else if (currentRole.value === 'manager') await managerService.cancelWork(cancelForm.value.workId, { reason: finalReason })
    
    alert('ยกเลิกงานสำเร็จ')
    showCancelModal.value = false
    loadData()
  } catch (error) { alert(error.response?.data?.message || 'ไม่สามารถยกเลิกได้') }
}

// =======================================
// 3. ฟังก์ชัน Format ข้อมูลทั่วไป
// =======================================
const formatRoleName = (role) => {
  if (!role) return 'ไม่ทราบตำแหน่ง'
  const roleMap = { 'nurse': 'พยาบาล', 'manager': 'ผู้จัดการ', 'employee': 'พนักงานเวรเปล', 'admin': 'ผู้ดูแลระบบ' }
  return roleMap[role.toLowerCase()] || role
}

const formatStatus = (status) => {
  const statusMap = { 'pending': 'รอดำเนินการ', 'accepted': 'รับงานแล้ว', 'in_progress': 'กำลังดำเนินการ', 'completed': 'เสร็จสิ้น', 'cancelled': 'ยกเลิก' }
  return statusMap[status] || status
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  return new Date(dateString).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) + ' น.'
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
@import '~/assets/css/style.css';

/* 🌟 สไตล์ตารางและการจัดระเบียบ */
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

.action-buttons { display: flex; flex-direction: column; gap: 6px; }
.assign-action { display: flex; flex-direction: column; gap: 6px; }

.pastel-select, .pastel-input { width: 100%; padding: 8px; border: 1.5px solid #caf0f8; border-radius: 8px; font-size: 13px; outline: none; background: #f7fcff; box-sizing: border-box; }
.pastel-select:focus, .pastel-input:focus { border-color: #8ecae6; }

.btn-assign { background-color: #219ebc; color: white; border: none; padding: 8px 12px; border-radius: 8px; font-size: 13px; cursor: pointer; transition: 0.2s; width: 100%; }
.btn-assign:hover:not(:disabled) { background-color: #023047; }
.btn-assign:disabled { background-color: #cbd5e1; cursor: not-allowed; }
.text-sm { font-size: 12px; }

.content-wrapper { background-color: #ffffff; border-radius: 16px; padding: 30px; box-shadow: 0 8px 24px rgba(179, 212, 255, 0.25); margin: auto; }
.header-actions { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; }
.header-actions h2 { color: #219ebc; margin: 0; }
.pastel-hr { border: 0; height: 1px; background: #caf0f8; margin-bottom: 20px; }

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
.status-completed { background-color: #d4edda; color: #155724; }
.status-cancelled { background-color: #f8d7da; color: #721c24; }

.btn-primary { background: linear-gradient(135deg, #8ecae6 0%, #219ebc 100%); color: white; padding: 10px 20px; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; }
.btn-warning { background-color: #fef08a; color: #854d0e; border: 1px solid #fde047; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 13px; transition: 0.2s; width: 100%; }
.btn-warning:hover { background-color: #fde047; }
.btn-danger { background-color: #fee2e2; color: #ef4444; border: 1px solid #fca5a5; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 13px; transition: 0.2s; width: 100%; }
.btn-danger:hover { background-color: #fecaca; }
.btn-secondary { background-color: #f1f5f9; color: #475569; border: 1px solid #cbd5e1; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 13px; transition: 0.2s; }
.btn-secondary:hover { background-color: #e2e8f0; }

.btn-action { color: white; border: none; padding: 8px 14px; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; transition: 0.2s; width: 100%; }
.btn-accept { background-color: #38bdf8; }
.btn-accept:hover { background-color: #0284c7; }
.btn-progress { background-color: #fbbf24; color: #78350f; }
.btn-progress:hover { background-color: #f59e0b; }
.btn-complete { background-color: #4ade80; color: #064e3b; }
.btn-complete:hover { background-color: #22c55e; }

/* 🌟 สไตล์สำหรับ Modal */
.modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(15, 23, 42, 0.4); backdrop-filter: blur(4px); display: flex; justify-content: center; align-items: center; z-index: 1000; }
.modal-content { background: #ffffff; padding: 30px; border-radius: 16px; width: 400px; box-shadow: 0 10px 25px rgba(179, 212, 255, 0.5); }
.modal-content h3 { color: #219ebc; margin-top: 0; margin-bottom: 20px; }
.input-label { display: block; font-size: 13px; font-weight: 600; color: #0f172a; margin-bottom: 5px; text-align: left; }
.modal-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 10px; }
</style>