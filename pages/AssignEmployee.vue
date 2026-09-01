<template>
  <div class="layout-container">
    <Navbar />

    <main class="main-content">
      <div class="content-wrapper">
        
        <div class="header-actions">
          <h2>คิวงานที่ได้รับมอบหมาย (Active Queue)</h2>
        </div>
        <hr class="pastel-hr" />

        <div v-if="isLoading" class="loading-text">กำลังโหลดข้อมูลคิวงาน...</div>
        
        <div class="table-responsive" v-else>
          <table class="pastel-table">
            <thead>
              <tr>
                <th width="15%">เวลาแจ้ง / ผู้แจ้ง</th>
                <th width="25%">หัวข้อผู้ป่วย/งาน</th>
                <th width="25%">การเดินทาง / อุปกรณ์</th>
                <th width="15%">สถานะ</th>
                <th width="20%">อัปเดตงาน</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="work in activeQueue" :key="work.work_id">
                
                <!-- 1. เวลา และ ผู้แจ้ง -->
                <td>
                  <div class="text-sm text-muted" style="margin-bottom: 4px;">⏰ {{ formatDate(work.created_at) }}</div>
                  <strong>{{ work.creator_username || work.creator_first_name || 'ไม่ทราบชื่อ' }}</strong>
                  <div class="text-sm text-muted">({{ formatRole(work.creator_role) }})</div>
                </td>

                <!-- 2. หัวข้อ และ รายละเอียด -->
                <td class="work-title">
                  <strong class="title-text">{{ work.title }}</strong>
                  <div class="work-desc" v-if="work.description">
                    📝 {{ work.description }}
                  </div>
                </td>

                <!-- 3. สถานที่ เวลา และรถเข็น -->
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

                <!-- 4. สถานะ -->
                <td>
                  <span :class="['status-badge', `status-${work.status}`]">
                    {{ formatStatus(work.status) }}
                  </span>
                </td>

                <!-- 5. ปุ่มอัปเดตสถานะงาน (แสดงตามสเต็ปการทำงาน) -->
                <td>
                  <button 
                    v-if="work.status === 'pending'" 
                    class="btn-action btn-accept" 
                    @click="handleChangeStatus(work.work_id, 'accepted')"
                  >
                    รับงาน
                  </button>

                  <button 
                    v-else-if="work.status === 'accepted'" 
                    class="btn-action btn-progress" 
                    @click="handleChangeStatus(work.work_id, 'in_progress')"
                  >
                    เริ่มดำเนินการ
                  </button>

                  <button 
                    v-else-if="work.status === 'in_progress'" 
                    class="btn-action btn-complete" 
                    @click="handleChangeStatus(work.work_id, 'completed')"
                  >
                    เสร็จสิ้นงาน
                  </button>
                </td>
                
              </tr>
              <tr v-if="activeQueue.length === 0">
                <td colspan="5" class="text-center empty-state">
                  <div style="font-size: 40px; margin-bottom: 10px;"></div>
                  <br>
                  คุณไม่มีคิวงานค้างในตอนนี้ พักผ่อนได้เลยครับ
                </td>
              </tr>
            </tbody>
          </table>
        </div>

      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useEmployeeService } from '~/composables/useEmployeeService'

const employeeService = useEmployeeService()
const works = ref([])
const isLoading = ref(true)

const loadData = async () => {
  isLoading.value = true
  try {
    const res = await employeeService.getEmployeeWorks()
    works.value = res.data || []
  } catch (error) {
    console.error('Error loading works:', error)
  } finally {
    isLoading.value = false
  }
}

// 🌟 พระเอกของหน้านี้: กรองเอาเฉพาะงานที่กำลังค้างอยู่ (ตัดเสร็จสิ้น/ยกเลิกออก)
const activeQueue = computed(() => {
  return works.value.filter(w => w.status !== 'completed' && w.status !== 'cancelled')
})

const handleChangeStatus = async (workId, newStatus) => {
  const statusMessages = {
    'accepted': 'คุณต้องการ "รับงาน" นี้ใช่หรือไม่?',
    'in_progress': 'คุณต้องการเปลี่ยนสถานะเป็น "เริ่มดำเนินการ" ใช่หรือไม่?',
    'completed': 'คุณทำภารกิจนี้ "เสร็จสิ้น" แล้วใช่หรือไม่?'
  }

  if (!confirm(statusMessages[newStatus])) return

  try {
    await employeeService.updateEmployeeWorkStatus(workId, newStatus)
    loadData() // โหลดข้อมูลใหม่ เมื่องานเสร็จสิ้น มันจะหายไปจากคิวนี้อัตโนมัติ
  } catch (error) {
    alert(error.response?.data?.message || 'เกิดข้อผิดพลาดในการอัปเดตสถานะ')
  }
}

const formatRole = (role) => {
  if (!role) return 'ไม่ทราบ'
  const roleMap = { 'nurse': 'พยาบาล', 'manager': 'ผู้จัดการ', 'employee': 'พนักงานเวรเปล', 'admin': 'ผู้ดูแลระบบ' }
  return roleMap[role.toLowerCase()] || role
}

const formatStatus = (status) => {
  const statusMap = {
    'pending': 'รอรับงาน',
    'accepted': 'รับงานแล้ว',
    'in_progress': 'กำลังดำเนินการ'
  }
  return statusMap[status] || status
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) + ' น.'
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
@import '~/assets/css/style.css';

/* 🌟 โครงสร้างพื้นฐาน */
.content-wrapper { background-color: #ffffff; border-radius: 16px; padding: 30px; box-shadow: 0 8px 24px rgba(179, 212, 255, 0.25); margin: 20px auto; max-width: auto; }
.header-actions { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.header-actions h2 { color: #219ebc; margin: 0; }
.pastel-hr { border: 0; height: 1px; background: #caf0f8; margin-bottom: 25px; }

/* 🌟 สไตล์ตาราง */
.table-responsive { overflow-x: auto; }
.pastel-table { width: 100%; border-collapse: collapse; text-align: left; }
.pastel-table th { background-color: #f7fcff; color: #023047; padding: 14px 15px; font-weight: 600; border-bottom: 2px solid #8ecae6; }
.pastel-table td { padding: 14px 15px; border-bottom: 1px solid #e2e8f0; color: #334155; vertical-align: middle; }
.pastel-table tbody tr:hover { background-color: #f0f9ff; }

/* 🌟 รายละเอียดในเซลล์ */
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
.text-muted { color: #64748b; }
.text-sm { font-size: 12px; }

/* 🌟 ป้ายสถานะ */
.status-badge { padding: 6px 14px; border-radius: 20px; font-size: 13px; font-weight: 600; display: inline-block; }
.status-pending { background-color: #fef08a; color: #854d0e; border: 1px solid #fde047; }
.status-accepted { background-color: #bae6fd; color: #0284c7; border: 1px solid #7dd3fc; }
.status-in_progress { background-color: #fca5a5; color: #7f1d1d; border: 1px solid #f87171; animation: pulse 2s infinite; }

/* 🌟 ปุ่มอัปเดตสถานะ */
.btn-action { color: white; border: none; padding: 10px 16px; border-radius: 10px; font-size: 14px; font-weight: 600; cursor: pointer; transition: 0.2s; width: 100%; box-shadow: 0 4px 6px rgba(0,0,0,0.05); }
.btn-accept { background-color: #38bdf8; }
.btn-accept:hover { background-color: #0284c7; transform: translateY(-2px); }
.btn-progress { background-color: #fbbf24; color: #78350f; }
.btn-progress:hover { background-color: #f59e0b; transform: translateY(-2px); }
.btn-complete { background-color: #4ade80; color: #064e3b; }
.btn-complete:hover { background-color: #22c55e; transform: translateY(-2px); }

/* 🌟 โหมดว่าง (ไม่มีงาน) */
.empty-state { text-align: center; color: #64748b; padding: 50px 20px !important; background: #f8fafc; border-radius: 12px; }

@keyframes pulse {
  0% { box-shadow: 0 0 0 0 rgba(248, 113, 113, 0.4); }
  70% { box-shadow: 0 0 0 6px rgba(248, 113, 113, 0); }
  100% { box-shadow: 0 0 0 0 rgba(248, 113, 113, 0); }
}
</style>