<template>
  <div class="layout-container">
    <Navbar />

    <main class="main-content">
      <div class="content-wrapper">
        
        <!-- 🌟 ส่วนหัวและปุ่มย้อนกลับ -->
        <div class="header-actions">
          <h2>
            <span v-if="!selectedEmployee">ประวัติการรับงาน (พนักงานเวรเปล)</span>
            <span v-else>
              แฟ้มประวัติของ: {{ selectedEmployee.first_name }} {{ selectedEmployee.last_name }}
            </span>
          </h2>
          <button v-if="selectedEmployee && currentRole !== 'employee'" class="btn-secondary" @click="selectedEmployee = null">
            ⬅ ย้อนกลับหน้ารวม
          </button>
        </div>
        <hr class="pastel-hr" />

        <div v-if="isLoading" class="loading-text">กำลังโหลดข้อมูลโปรไฟล์...</div>
        
        <div v-else>
          <!-- ========================================== -->
          <!-- 🌟 มุมมองที่ 1: หน้ารวมโปรไฟล์พนักงาน (Grid) -->
          <!-- ========================================== -->
          <div v-if="!selectedEmployee">
            
            <div class="filter-section" v-if="currentRole !== 'employee'">
              <div class="filter-group" style="flex: 1;">
                <label>🔍 ค้นหาพนักงานเวรเปล (ชื่อ หรือ รหัส):</label>
                <input 
                  type="text" 
                  v-model="searchQuery" 
                  class="pastel-input" 
                  placeholder="พิมพ์ชื่อพนักงานที่ต้องการค้นหา..." 
                />
              </div>
            </div>

            <div class="profile-grid">
              <div class="profile-card" v-for="emp in processedEmployees" :key="emp.user_id">
                <div class="card-header">
                  <div class="avatar-circle">
                    {{ emp.first_name ? emp.first_name.substring(0, 1) : 'U' }}
                  </div>
                  <div class="emp-info">
                    <h4>{{ emp.first_name }} {{ emp.last_name }}</h4>
                    <p class="role-text">พนักงานเวรเปล</p>
                  </div>
                </div>
                
                <div class="card-stats">
                  <div class="stat-box">
                    <span class="stat-number text-primary">{{ emp.total }}</span>
                    <span class="stat-label">งานทั้งหมด</span>
                  </div>
                  <div class="stat-box">
                    <span class="stat-number text-success">{{ emp.completed }}</span>
                    <span class="stat-label">เสร็จสิ้น</span>
                  </div>
                  <div class="stat-box">
                    <span class="stat-number text-danger">{{ emp.cancelled }}</span>
                    <span class="stat-label">ยกเลิก</span>
                  </div>
                </div>

                <button class="btn-primary btn-full" @click="viewEmployeeDetails(emp)">
                  ดูแฟ้มประวัติส่วนตัว
                </button>
              </div>

              <div v-if="processedEmployees.length === 0" class="text-center w-100">
                ไม่มีข้อมูลพนักงานที่ค้นหา
              </div>
            </div>

          </div>

          <!-- ========================================== -->
          <!-- 🌟 มุมมองที่ 2: แฟ้มประวัติส่วนตัว (Detail Profile) -->
          <!-- ========================================== -->
          <div v-else class="employee-detail-section">
            
            <!-- 1. ข้อมูลส่วนตัว -->
            <div class="personal-summary">
              <div class="avatar-circle large">
                {{ selectedEmployee.first_name ? selectedEmployee.first_name.substring(0, 1) : 'U' }}
              </div>
              <div class="personal-info">
                <h3>{{ selectedEmployee.first_name }} {{ selectedEmployee.last_name }}</h3>
                <p class="text-muted" style="margin: 0 0 10px 0;">ตำแหน่ง: พนักงานเวรเปล</p>
                <div class="badge-group">
                  <span class="stat-badge primary">💼 ยอดรวมตลอดชีพ: {{ selectedEmployee.total }} งาน</span>
                </div>
              </div>
            </div>

            <!-- 2. Dashboard สรุปยอดของพนักงานคนนี้ (ตามเดือน/วันที่เลือก) -->
            <div class="summary-dashboard">
              <div class="stat-card primary">
                <div class="stat-icon">📅</div>
                <div class="stat-info">
                  <h3>งานเดือนนี้</h3>
                  <p class="stat-num">{{ empMonthlyTotal }} <span class="text-sm">รายการ</span></p>
                </div>
              </div>
              <div class="stat-card success">
                <div class="stat-icon">✅</div>
                <div class="stat-info">
                  <h3>สำเร็จเดือนนี้</h3>
                  <p class="stat-num">{{ empMonthlyCompleted }} <span class="text-sm">รายการ</span></p>
                </div>
              </div>
              <div class="stat-card danger">
                <div class="stat-icon">❌</div>
                <div class="stat-info">
                  <h3>ยกเลิกเดือนนี้</h3>
                  <p class="stat-num">{{ empMonthlyCancelled }} <span class="text-sm">รายการ</span></p>
                </div>
              </div>
              <div class="stat-card warning" style="background: linear-gradient(135deg, #facc15 0%, #ca8a04 100%);">
                <div class="stat-icon">📝</div>
                <div class="stat-info">
                  <h3>งานของวันที่เลือก</h3>
                  <p class="stat-num">{{ empDailyTotal }} <span class="text-sm">รายการ</span></p>
                </div>
              </div>
            </div>

            <!-- 3. ค้นหาและตัวกรองประวัติภายในโปรไฟล์ -->
            <div class="filter-section">
              <div class="filter-group">
                <label>เลือกเดือน:</label>
                <input type="month" v-model="detailSearchMonth" class="pastel-input" @change="detailSearchDate = ''" />
              </div>
              
              <div class="filter-group">
                <label>ค้นหาวันที่ระบุ:</label>
                <input type="date" v-model="detailSearchDate" class="pastel-input" />
              </div>

              <div class="filter-group">
                <label>สถานะงาน:</label>
                <select v-model="detailFilterStatus" class="pastel-select">
                  <option value="all">ทั้งหมด (เสร็จสิ้น & ยกเลิก)</option>
                  <option value="completed">✅ เสร็จสิ้นแล้ว</option>
                  <option value="cancelled">❌ ถูกยกเลิก</option>
                </select>
              </div>
              
              <button class="btn-secondary btn-clear" @click="clearDetailFilters">ล้างตัวกรอง</button>
            </div>

            <!-- 4. ตารางประวัติงานของพนักงานคนนี้ -->
            <div class="table-responsive">
              <table class="pastel-table">
                <thead>
                  <tr>
                    <th width="15%">วันที่ / เวลา</th>
                    <th width="20%">หัวข้อผู้ป่วย/งาน</th>
                    <th width="25%">การเดินทาง / อุปกรณ์</th>
                    <th width="15%">ผู้แจ้งงาน</th>
                    <th width="15%">สถานะ</th>
                    <th width="10%">รายละเอียด</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="work in filteredEmployeeWorks" :key="work.work_id">
                    <td>
                      <strong>{{ formatDateOnly(work.created_at) }}</strong>
                      <div class="text-sm text-muted">⏰ {{ formatTimeOnly(work.created_at) }} น.</div>
                    </td>
                    <td class="work-title">
                      <strong class="title-text">{{ work.title }}</strong>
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
                      <div class="text-sm text-muted">
                        {{ work.creator_username || work.creator_first_name || 'ไม่ทราบชื่อ' }}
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
                        {{ work.cancel_reason || '-' }}
                      </div>
                      <div v-else class="text-muted">
                        {{ work.description || '-' }}
                      </div>
                    </td>
                  </tr>
                  <tr v-if="filteredEmployeeWorks.length === 0">
                    <td colspan="6" class="text-center">ไม่มีข้อมูลประวัติในช่วงเวลาที่ค้นหา</td>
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
import { useManagerService } from '~/composables/useManagerService'
import { useEmployeeService } from '~/composables/useEmployeeService'
import { useSuperVisorService } from '~/composables/useSuperVisorService'

const userStore = useUserStore()
const managerService = useManagerService()
const employeeService = useEmployeeService()
const supervisorService = useSuperVisorService()

const isLoading = ref(true)
const employeesList = ref([]) 
const allWorks = ref([])      

const searchQuery = ref('')
const selectedEmployee = ref(null) 

// 🌟 ตัวแปรสำหรับการค้นหาภายในโปรไฟล์ส่วนตัว
const today = new Date()
const currentMonthStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`

const detailSearchMonth = ref(currentMonthStr)
const detailSearchDate = ref('')
const detailFilterStatus = ref('all')

const currentRole = computed(() => userStore.role ? userStore.role.toLowerCase() : '')

// ==========================================
// 1. ดึงข้อมูล
// ==========================================
const loadData = async () => {
  isLoading.value = true
  try {
    if (currentRole.value === 'employee') {
      const res = await employeeService.getEmployeeWorks()
      const rawWorks = res.data || []
      allWorks.value = rawWorks.filter(w => w.status === 'completed' || w.status === 'cancelled')
      
      // 🌟 เพิ่มการคำนวณยอดรวมให้ Employee
      const completedCount = allWorks.value.filter(w => w.status === 'completed').length
      const cancelledCount = allWorks.value.filter(w => w.status === 'cancelled').length

      employeesList.value = [{
        user_id: userStore.user_id || 'me',
        first_name: userStore.username || 'ฉัน',
        last_name: '(ข้อมูลส่วนตัว)',
        works: allWorks.value, 
        total: completedCount + cancelledCount, 
        completed: completedCount,
        cancelled: cancelledCount
      }]
      
      viewEmployeeDetails(employeesList.value[0])
      
    } else if (currentRole.value === 'manager') {
      // 👨‍💼 สำหรับ Manager: ดึงจาก API ของ Manager
      const [empRes, worksRes] = await Promise.all([
        managerService.getEmployee(),
        managerService.getWorks()
      ])
      
      employeesList.value = empRes.data || []
      const rawWorks = worksRes.data || []
      allWorks.value = rawWorks.filter(w => (w.status === 'completed' || w.status === 'cancelled') && w.employee_id)
      
    } else if (['supervisor', 'admin'].includes(currentRole.value)) {
      // 👑 สำหรับ Supervisor/Admin: ดึงรายชื่อพนักงานจาก API ของ Supervisor โดยตรง
      // (ต้องแน่ใจว่าคุณสร้างฟังก์ชัน getEmployee ไว้ใน useSuperVisorService แล้วตามที่คุยกันก่อนหน้านี้)
      const [empRes, worksRes] = await Promise.all([
        supervisorService.getEmployee(),
        supervisorService.getEmployeeTotalHistory()
      ])
      
      // ได้รายชื่อพนักงานครบทุกคนแน่นอน 100% แม้คนนั้นจะยังไม่เคยรับงานเลยก็ตาม
      employeesList.value = empRes.data || [] 
      const rawWorks = worksRes.data || []
      allWorks.value = rawWorks.filter(w => (w.status === 'completed' || w.status === 'cancelled') && w.employee_id)
    }
  } catch (error) {
    console.error('Error loading data:', error)
  } finally {
    isLoading.value = false
  }
}
// ==========================================
// 2. ข้อมูลภาพรวมหน้ารวม
// ==========================================
const processedEmployees = computed(() => {
  let result = employeesList.value.map(emp => {
    const empWorks = allWorks.value.filter(w => w.employee_id === emp.user_id || currentRole.value === 'employee')
    const completed = empWorks.filter(w => w.status === 'completed').length
    const cancelled = empWorks.filter(w => w.status === 'cancelled').length
    return {
      ...emp,
      total: completed + cancelled,
      completed,
      cancelled,
      works: empWorks
    }
  })

  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    result = result.filter(emp => 
      (emp.first_name && emp.first_name.toLowerCase().includes(q)) || 
      (emp.last_name && emp.last_name.toLowerCase().includes(q))
    )
  }
  return result
})

// ==========================================
// 3. ข้อมูลคำนวณสำหรับ "แฟ้มประวัติส่วนตัว" (Detail Section)
// ==========================================

// ฟังก์ชันเมื่อกดดูรายละเอียด ให้รีเซ็ตตัวกรองเป็นเดือนปัจจุบันเสมอ
const viewEmployeeDetails = (emp) => {
  selectedEmployee.value = emp
  detailSearchMonth.value = currentMonthStr
  detailSearchDate.value = ''
  detailFilterStatus.value = 'all'
}

const clearDetailFilters = () => {
  detailSearchMonth.value = currentMonthStr
  detailSearchDate.value = ''
  detailFilterStatus.value = 'all'
}

// กรองตารางประวัติของพนักงานที่ถูกเลือกตามตัวกรอง
const filteredEmployeeWorks = computed(() => {
  if (!selectedEmployee.value) return []
  let works = selectedEmployee.value.works || []

  if (detailSearchMonth.value) {
    works = works.filter(w => w.created_at && w.created_at.startsWith(detailSearchMonth.value))
  }
  if (detailSearchDate.value) {
    works = works.filter(w => w.created_at && w.created_at.startsWith(detailSearchDate.value))
  }
  if (detailFilterStatus.value !== 'all') {
    works = works.filter(w => w.status === detailFilterStatus.value)
  }
  return works
})

// คำนวณสรุปยอดรายเดือนของพนักงาน
const empMonthlyWorks = computed(() => {
  if (!selectedEmployee.value) return []
  const monthTarget = detailSearchMonth.value || currentMonthStr
  return selectedEmployee.value.works.filter(w => w.created_at && w.created_at.startsWith(monthTarget))
})

const empMonthlyTotal = computed(() => empMonthlyWorks.value.length)
const empMonthlyCompleted = computed(() => empMonthlyWorks.value.filter(w => w.status === 'completed').length)
const empMonthlyCancelled = computed(() => empMonthlyWorks.value.filter(w => w.status === 'cancelled').length)

// คำนวณสรุปยอดรายวันของพนักงาน
const empDailyTotal = computed(() => {
  if (!selectedEmployee.value) return 0
  const dateTarget = detailSearchDate.value || today.toISOString().split('T')[0]
  return selectedEmployee.value.works.filter(w => w.created_at && w.created_at.startsWith(dateTarget)).length
})

// ==========================================
// 4. ฟังก์ชันช่วยเหลือทั่วไป
// ==========================================
const formatStatus = (status) => { const map = { 'completed': 'เสร็จสิ้น', 'cancelled': 'ยกเลิก' }; return map[status] || status }
const formatDateOnly = (dateStr) => { if (!dateStr) return '-'; return new Date(dateStr).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' }) }
const formatTimeOnly = (dateStr) => { if (!dateStr) return '-'; return new Date(dateStr).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) }

onMounted(() => loadData())
</script>

<style scoped>
@import '~/assets/css/style.css';

.content-wrapper { background-color: #ffffff; border-radius: 16px; padding: 30px; box-shadow: 0 8px 24px rgba(179, 212, 255, 0.25); margin: auto; }
.header-actions { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;}
.header-actions h2 { color: #219ebc; margin: 0; }
.pastel-hr { border: 0; height: 1px; background: #caf0f8; margin-bottom: 25px; }

/* 🌟 ค้นหาหน้าหลัก */
.filter-section { display: flex; align-items: flex-end; gap: 15px; background: #f8fafc; padding: 20px; border-radius: 12px; margin-bottom: 30px; border: 1px solid #e2e8f0; }
.filter-group { flex: 1; display: flex; flex-direction: column; }
.filter-group label { font-size: 13px; font-weight: 600; color: #475569; margin-bottom: 6px; display: block; }
.pastel-input, .pastel-select { width: 100%; padding: 10px 15px; border: 1.5px solid #cbd5e1; border-radius: 8px; font-size: 14px; outline: none; background: #ffffff; box-sizing: border-box; }
.pastel-input:focus, .pastel-select:focus { border-color: #38bdf8; }
.btn-clear { padding: 10px 20px; height: 42px; margin-top: auto; }

/* 🌟 Profile Cards Grid */
.profile-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 25px; }
.profile-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 20px; box-shadow: 0 4px 15px rgba(0,0,0,0.03); transition: transform 0.2s, box-shadow 0.2s; }
.profile-card:hover { transform: translateY(-5px); box-shadow: 0 8px 25px rgba(56, 189, 248, 0.15); border-color: #bae6fd; }

.card-header { display: flex; align-items: center; gap: 15px; margin-bottom: 20px; }
.avatar-circle { width: 50px; height: 50px; background: linear-gradient(135deg, #38bdf8, #0284c7); color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 22px; font-weight: bold; }
.avatar-circle.large { width: 70px; height: 70px; font-size: 30px; }
.emp-info h4 { margin: 0 0 4px 0; color: #0f172a; font-size: 16px; }
.role-text { margin: 0; font-size: 13px; color: #64748b; }

.card-stats { display: flex; justify-content: space-between; background: #f8fafc; padding: 15px; border-radius: 12px; margin-bottom: 20px; }
.stat-box { text-align: center; }
.stat-number { display: block; font-size: 20px; font-weight: 700; margin-bottom: 4px; }
.stat-label { font-size: 12px; color: #64748b; }
.text-primary { color: #0284c7; }
.text-success { color: #16a34a; }
.text-danger { color: #dc2626; }

.btn-full { width: 100%; padding: 10px; border-radius: 8px; font-weight: 600; cursor: pointer; transition: 0.2s; background: #e0f2fe; color: #0284c7; border: 1px solid #bae6fd; }
.btn-full:hover { background: #38bdf8; color: white; }
.btn-secondary { background-color: #f1f5f9; color: #475569; border: 1px solid #cbd5e1; border-radius: 8px; cursor: pointer; font-size: 14px; font-weight: 600; padding: 8px 16px; transition: 0.2s; }
.btn-secondary:hover { background-color: #e2e8f0; }

/* 🌟 รายละเอียดโปรไฟล์บุคคล (Detail Section) */
.employee-detail-section { animation: fadeIn 0.3s ease-in-out; }
.personal-summary { display: flex; align-items: center; gap: 20px; background: #f0f9ff; padding: 25px; border-radius: 16px; border: 1px solid #bae6fd; margin-bottom: 25px; }
.personal-info h3 { margin: 0 0 5px 0; color: #0284c7; font-size: 22px; }
.badge-group { display: flex; gap: 10px; }
.stat-badge { padding: 6px 12px; border-radius: 20px; font-size: 13px; font-weight: 600; }
.stat-badge.primary { background-color: #e0f2fe; color: #0284c7; border: 1px solid #bae6fd; }

/* 🌟 Dashboard สรุปยอด 4 ช่อง */
.summary-dashboard { display: flex; gap: 15px; margin-bottom: 30px; }
.stat-card { flex: 1; display: flex; align-items: center; padding: 15px; border-radius: 16px; color: white; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
.stat-card.primary { background: linear-gradient(135deg, #38bdf8 0%, #0284c7 100%); }
.stat-card.success { background: linear-gradient(135deg, #4ade80 0%, #16a34a 100%); }
.stat-card.danger { background: linear-gradient(135deg, #f87171 0%, #dc2626 100%); }
.stat-card.warning { color: white; }
.stat-icon { font-size: 30px; margin-right: 15px; }
.stat-info h3 { margin: 0; font-size: 14px; font-weight: 500; opacity: 0.9; }
.stat-num { margin: 5px 0 0 0; font-size: 24px; font-weight: bold; }
.stat-num .text-sm { font-size: 13px; font-weight: normal; opacity: 0.8; }

/* 🌟 ตารางข้อมูล */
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
.text-danger { color: #dc2626; }
.w-100 { width: 100%; }

.status-badge { padding: 5px 12px; border-radius: 20px; font-size: 13px; font-weight: 500; }
.status-completed { background-color: #dcfce7; color: #16a34a; }
.status-cancelled { background-color: #fee2e2; color: #dc2626; }

@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
</style>