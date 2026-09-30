<template>
  <div class="layout-container">
    <Navbar />

    <main class="main-content">
      <div class="content-wrapper">
        
        <div class="header-actions">
          <h2>สรุปประวัติการทำงาน ({{ formatRoleName(currentRole) }})</h2>
        </div>
        <hr class="pastel-hr" />

        <div v-if="isLoading" class="loading-text">กำลังโหลดข้อมูล...</div>
        
        <div v-else>
          <!-- 🌟 ส่วนที่ 1: Dashboard สรุปภาพรวมรายเดือน/รายวัน (เห็นทุกคน) -->
          <div class="summary-dashboard">
            <div class="stat-card primary">
              <div class="stat-icon">📅</div>
              <div class="stat-info">
                <h3>งานทั้งหมดในเดือนนี้</h3>
                <p class="stat-num">{{ monthlyTotal }} <span class="text-sm">รายการ</span></p>
              </div>
            </div>
            
            <div class="stat-card success">
              <div class="stat-icon">📝</div>
              <div class="stat-info">
                <h3>รายการของวันที่เลือก</h3>
                <p class="stat-num">{{ dailyTotal }} <span class="text-sm">รายการ</span></p>
              </div>
            </div>

            <div class="stat-card danger">
              <div class="stat-icon">❌</div>
              <div class="stat-info">
                <h3>ยกเลิกในเดือนนี้</h3>
                <p class="stat-num">{{ monthlyCancelled }} <span class="text-sm">รายการ</span></p>
              </div>
            </div>
          </div>

          <!-- 🌟 ส่วนที่ 2: ตัวกรองการค้นหา -->
          <div class="filter-section">
            <div class="filter-group">
              <label>เลือกเดือน:</label>
              <input type="month" v-model="searchMonth" class="pastel-input" @change="resetDate" />
            </div>
            
            <div class="filter-group">
              <label>ค้นหาวันที่ระบุ:</label>
              <input type="date" v-model="searchDate" class="pastel-input" />
            </div>

            <div class="filter-group">
              <label>สถานะงาน:</label>
              <select v-model="filterStatus" class="pastel-select">
                <option value="all">ทั้งหมด (เสร็จสิ้น & ยกเลิก)</option>
                <option value="completed">✅ เสร็จสิ้นแล้ว</option>
                <option value="cancelled">❌ ถูกยกเลิก</option>
              </select>
            </div>
            
            <button class="btn-secondary btn-clear" @click="clearFilters">ล้างตัวกรอง</button>
          </div>

          <!-- 🌟 ส่วนที่ 3: กราฟสรุปภาพรวม (เฉพาะ Supervisor และ Admin) -->
          <div v-if="['supervisor', 'admin'].includes(currentRole) && filteredTableData.length > 0" class="graph-section">
            <h3 class="section-title">📊 สัดส่วนการแจ้งงาน (Nurse vs Manager)</h3>
            <div class="graph-card">
              
              <div class="bar-row">
                <span class="bar-label">👩‍⚕️ พยาบาล ({{ nurseWorks.length }} งาน)</span>
                <div class="bar-track">
                  <div class="bar-fill nurse-bg" :style="{ width: nursePct + '%' }"></div>
                </div>
                <span class="bar-pct">{{ nursePct }}%</span>
              </div>

              <div class="bar-row">
                <span class="bar-label">👨‍💼 ผู้จัดการ ({{ managerWorks.length }} งาน)</span>
                <div class="bar-track">
                  <div class="bar-fill manager-bg" :style="{ width: managerPct + '%' }"></div>
                </div>
                <span class="bar-pct">{{ managerPct }}%</span>
              </div>

            </div>
          </div>

          <!-- 🌟 ส่วนที่ 4: ตารางแสดงประวัติ (แยกส่วนตาม Role อัตโนมัติ) -->
          <div v-for="(section, idx) in tableSections" :key="idx" class="table-container">
            <h3 v-if="section.title" class="section-title">{{ section.title }}</h3>
            
            <div class="table-responsive">
              <table class="pastel-table">
                <thead>
                  <tr>
                    <th width="15%">วันที่ / เวลา</th>
                    <th width="20%">หัวข้อผู้ป่วย/งาน</th>
                    <th width="25%">การเดินทาง / อุปกรณ์</th>
                    <th width="15%">ผู้รับผิดชอบ</th>
                    <th width="15%">สถานะ</th>
                    <th width="10%">รายละเอียด</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="work in section.data" :key="work.work_id">
                    
                    <td>
                      <strong>{{ formatDateOnly(work.created_at) }}</strong>
                      <div class="text-sm text-muted">⏰ {{ formatTimeOnly(work.created_at) }} น.</div>
                    </td>

                    <td class="work-title">
                      <strong class="title-text">{{ work.title }}</strong>
                      <!-- 🌟 ซ่อนชื่อผู้แจ้งงาน ถ้า Role คือ Nurse -->
                      <div v-if="currentRole !== 'nurse'" class="text-sm text-muted">
                        ผู้แจ้ง: {{ work.creator_username || work.creator_first_name || 'ไม่ทราบชื่อ' }}
                      </div>
                    </td>

                    <td>
                      <div class="route-info">
                        <span class="route-label from">จาก:</span> {{ work.origin || '-' }} <br>
                        <span class="route-label to">ไป:</span> {{ work.destination || '-' }}
                      </div>
                      <div class="work-tags">
                        <span class="tag tag-equip">🦽 {{ work.equipment_type || '-' }}</span>
                      </div>
                    </td>

                    <td>
                      <div class="emp-name text-muted">
                        <span v-if="work.employee_first_name">✅ {{ work.employee_first_name }} {{ work.employee_last_name }}</span>
                        <span v-else>-</span>
                      </div>
                    </td>

                    <td>
                      <span :class="['status-badge', `status-${work.status}`]">
                        {{ formatStatus(work.status) }}
                      </span>
                    </td>

                    <td style="font-size: 13px;">
                      <div v-if="work.status === 'cancelled'" class="text-danger">
                        <strong>เหตุผล:</strong><br>
                        {{ work.cancel_reason || 'ไม่มีเหตุผลระบุ' }}
                      </div>
                      <div v-else class="text-muted">
                        {{ work.description || '-' }}
                      </div>
                    </td>

                  </tr>
                  <tr v-if="section.data.length === 0">
                    <td colspan="6" class="text-center">ไม่มีข้อมูลประวัติในหมวดหมู่นี้</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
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
import { useSuperVisorService } from '~/composables/useSuperVisorService' // 🌟 1. นำเข้า Service ใหม่

const userStore = useUserStore()
const nurseService = useNurseService()
const managerService = useManagerService()
const employeeService = useEmployeeService()
const supervisorService = useSuperVisorService() // 🌟 2. ประกาศเรียกใช้งาน

const isLoading = ref(true)
const allWorks = ref([])

const today = new Date()
const currentMonthStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`

const searchMonth = ref(currentMonthStr)
const searchDate = ref('')
const filterStatus = ref('all')

const currentRole = computed(() => userStore.role ? userStore.role.toLowerCase() : '')

// ==========================================
// 1. ดึงข้อมูล
// ==========================================
const loadHistoryData = async () => {
  isLoading.value = true
  try {
    let rawData = [] // สร้างตัวแปรมารองรับข้อมูล

    if (currentRole.value === 'nurse') {
      const res = await nurseService.getWorks()
      rawData = res.data || []
    } 
    else if (currentRole.value === 'manager') {
      const res = await managerService.getWorks()
      rawData = res.data || []
    } 
    else if (['supervisor', 'admin'].includes(currentRole.value)) {
      // 🌟 3. กรณี Supervisor หรือ Admin ให้ยิง API 2 เส้นพร้อมกัน (เพื่อความรวดเร็ว)
      const [wardRes, managerRes] = await Promise.all([
        supervisorService.getNurseTotalHistory(),
        supervisorService.getManagerTotalHistory(),
      ])
      const wardData = (wardRes.data || []).map(w => ({ ...w, creator_role: 'nurse' }))
      const managerData = (managerRes.data || []).map(w => ({ ...w, creator_role: 'manager' }))
      // 🌟 นำ Array ของทั้งสองแผนกมาต่อกัน (Merge Array)
      rawData = [...wardData, ...managerData]
    } 
    else if (currentRole.value === 'employee') {
      const res = await employeeService.getEmployeeWorks()
      rawData = res.data || []
    }
    
    // กรองเอาเฉพาะ เสร็จสิ้น และ ยกเลิก เท่านั้น
    allWorks.value = rawData.filter(w => w.status === 'completed' || w.status === 'cancelled')

  } catch (error) {
    console.error('Error loading history:', error)
  } finally {
    isLoading.value = false
  }
}

// ==========================================
// 2. กรองข้อมูล (เดือน/วัน/สถานะ)
// ==========================================
const worksInSelectedMonth = computed(() => {
  if (!searchMonth.value) return allWorks.value
  return allWorks.value.filter(work => work.created_at && work.created_at.startsWith(searchMonth.value))
})

const filteredTableData = computed(() => {
  let result = worksInSelectedMonth.value
  if (searchDate.value) result = result.filter(w => w.created_at && w.created_at.startsWith(searchDate.value))
  if (filterStatus.value !== 'all') result = result.filter(w => w.status === filterStatus.value)
  return result
})

// ==========================================
// 3. แยกข้อมูลสำหรับ Manager / Supervisor / Admin
// ==========================================
// 🌟 โค้ดส่วนนี้จะทำงานได้สมบูรณ์แบบ เพราะ rawData มีงานของทั้ง 2 Role ปนกันอยู่แล้ว
const nurseWorks = computed(() => filteredTableData.value.filter(w => w.creator_role === 'nurse'))
const managerWorks = computed(() => filteredTableData.value.filter(w => w.creator_role === 'manager'))

// ==========================================
// 4. จัดเตรียม Sections ของตารางตามสิทธิ์
// ==========================================
const tableSections = computed(() => {
  if (['manager', 'supervisor', 'admin'].includes(currentRole.value)) {
    return [
      { title: '🏥 ประวัติงานที่รับจากพยาบาล (Nurse)', data: nurseWorks.value },
      { title: '👨‍💼 ประวัติงานที่แจ้งโดยผู้จัดการ (Manager)', data: managerWorks.value }
    ]
  } else {
    // สำหรับ Nurse และ Employee แสดงตารางเดียวรวมกันเลย
    return [
      { title: '', data: filteredTableData.value }
    ]
  }
})

// ==========================================
// 5. คำนวณเปอร์เซ็นต์สำหรับกราฟ (Supervisor & Admin)
// ==========================================
const nursePct = computed(() => {
  const total = filteredTableData.value.length
  return total === 0 ? 0 : Math.round((nurseWorks.value.length / total) * 100)
})
const managerPct = computed(() => {
  const total = filteredTableData.value.length
  return total === 0 ? 0 : Math.round((managerWorks.value.length / total) * 100)
})

// ==========================================
// 6. สรุปยอด Dashboard
// ==========================================
const monthlyTotal = computed(() => worksInSelectedMonth.value.length)
const dailyTotal = computed(() => {
  const targetDate = searchDate.value || today.toISOString().split('T')[0]
  return worksInSelectedMonth.value.filter(w => w.created_at && w.created_at.startsWith(targetDate)).length
})
const monthlyCancelled = computed(() => worksInSelectedMonth.value.filter(w => w.status === 'cancelled').length)

// ฟังก์ชันช่วยเหลือต่างๆ
const resetDate = () => { searchDate.value = '' }
const clearFilters = () => { searchMonth.value = currentMonthStr; searchDate.value = ''; filterStatus.value = 'all' }
const formatRoleName = (role) => { const map = { 'nurse': 'พยาบาล', 'manager': 'ผู้จัดการ', 'employee': 'พนักงานเวรเปล', 'supervisor': 'หัวหน้างาน', 'admin': 'ผู้ดูแลระบบ' }; return map[role] || role }
const formatStatus = (status) => { const map = { 'completed': 'เสร็จสิ้น', 'cancelled': 'ยกเลิก' }; return map[status] || status }
const formatDateOnly = (dateStr) => { if (!dateStr) return '-'; return new Date(dateStr).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' }) }
const formatTimeOnly = (dateStr) => { if (!dateStr) return '-'; return new Date(dateStr).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) }

onMounted(() => loadHistoryData())
</script>

<style scoped>
@import '~/assets/css/style.css';

.content-wrapper { background-color: #ffffff; border-radius: 16px; padding: 30px; box-shadow: 0 8px 24px rgba(179, 212, 255, 0.25); margin: auto; }
.header-actions h2 { color: #219ebc; margin: 0; margin-bottom: 20px;}
.pastel-hr { border: 0; height: 1px; background: #caf0f8; margin-bottom: 25px; }
.section-title { color: #023047; font-size: 18px; margin-bottom: 15px; font-weight: 600; padding-left: 10px; border-left: 4px solid #38bdf8;}

/* 🌟 Dashboard สรุปยอด */
.summary-dashboard { display: flex; gap: 20px; margin-bottom: 30px; }
.stat-card { flex: 1; display: flex; align-items: center; padding: 20px; border-radius: 16px; color: white; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
.stat-card.primary { background: linear-gradient(135deg, #38bdf8 0%, #0284c7 100%); }
.stat-card.success { background: linear-gradient(135deg, #4ade80 0%, #16a34a 100%); }
.stat-card.danger { background: linear-gradient(135deg, #f87171 0%, #dc2626 100%); }
.stat-icon { font-size: 36px; margin-right: 15px; }
.stat-info h3 { margin: 0; font-size: 15px; font-weight: 500; opacity: 0.9; }
.stat-num { margin: 5px 0 0 0; font-size: 28px; font-weight: bold; }
.stat-num .text-sm { font-size: 14px; font-weight: normal; opacity: 0.8; }

/* 🌟 ตัวกรองการค้นหา */
.filter-section { display: flex; align-items: flex-end; gap: 15px; background: #f8fafc; padding: 20px; border-radius: 12px; margin-bottom: 30px; border: 1px solid #e2e8f0; }
.filter-group { display: flex; flex-direction: column; flex: 1; }
.filter-group label { font-size: 13px; font-weight: 600; color: #475569; margin-bottom: 6px; }
.pastel-select, .pastel-input { width: 100%; padding: 10px; border: 1.5px solid #cbd5e1; border-radius: 8px; font-size: 14px; outline: none; background: #ffffff; box-sizing: border-box; }
.pastel-select:focus, .pastel-input:focus { border-color: #38bdf8; }
.btn-clear { padding: 10px 20px; height: 42px; margin-top: auto; }

/* 🌟 กราฟแท่ง CSS (Bar Chart) */
.graph-section { margin-bottom: 35px; }
.graph-card { background: #f8fafc; border: 1px solid #e2e8f0; padding: 20px; border-radius: 12px; }
.bar-row { display: flex; align-items: center; margin-bottom: 12px; }
.bar-row:last-child { margin-bottom: 0; }
.bar-label { width: 160px; font-size: 14px; font-weight: 600; color: #334155; }
.bar-track { flex: 1; height: 20px; background: #e2e8f0; border-radius: 10px; overflow: hidden; margin: 0 15px; }
.bar-fill { height: 100%; transition: width 0.8s ease-in-out; }
.nurse-bg { background: linear-gradient(90deg, #f472b6, #db2777); }
.manager-bg { background: linear-gradient(90deg, #38bdf8, #0284c7); }
.bar-pct { width: 40px; font-weight: bold; font-size: 14px; color: #0f172a; text-align: right; }

/* 🌟 ตารางข้อมูล */
.table-container { margin-bottom: 30px; }
.title-text { font-size: 15px; color: #0f172a; display: block; margin-bottom: 4px; }
.route-info { font-size: 13px; color: #334155; margin-bottom: 8px; line-height: 1.5; }
.route-label { font-weight: 600; }
.route-label.from { color: #0284c7; }
.route-label.to { color: #ea580c; }
.work-tags { display: flex; gap: 8px; flex-wrap: wrap; }
.tag { padding: 3px 8px; border-radius: 6px; font-size: 11px; font-weight: 600; }
.tag-equip { background-color: #fef08a; color: #854d0e; }

.table-responsive { overflow-x: auto; }
.pastel-table { width: 100%; border-collapse: collapse; text-align: left; }
.pastel-table th { background-color: #f7fcff; color: #023047; padding: 12px 15px; font-weight: 600; border-bottom: 2px solid #8ecae6; }
.pastel-table td { padding: 12px 15px; border-bottom: 1px solid #e2e8f0; color: #334155; vertical-align: middle; }
.pastel-table tbody tr:hover { background-color: #f0f9ff; }
.text-center { text-align: center; color: #64748b; padding: 30px !important; }

.status-badge { padding: 5px 12px; border-radius: 20px; font-size: 13px; font-weight: 500; }
.status-completed { background-color: #dcfce7; color: #16a34a; }
.status-cancelled { background-color: #fee2e2; color: #dc2626; }
.text-danger { color: #dc2626; }

.btn-secondary { background-color: #f1f5f9; color: #475569; border: 1px solid #cbd5e1; border-radius: 8px; cursor: pointer; font-size: 14px; font-weight: 600; transition: 0.2s; }
.btn-secondary:hover { background-color: #e2e8f0; }
</style>