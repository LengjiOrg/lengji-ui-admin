<template>
  <ContentWrap>
    <el-button plain @click="getData">
      <Icon icon="ep:search" class="mr-5px" /> 获取线路方案</el-button>
    <el-button @click="hanldeEdit" :type="isEditing ? 'warning' : 'primary'">
      <Icon icon="ep:edit" class="mr-5px" />
      {{ isEditing ? '保存' : '编辑' }}</el-button>
    <el-button v-show="isEditing" type="info" @click="handleCancel" plain>取消</el-button>
    <el-button type="success" plain @click="handleExport" :loading="exportLoading">
      <Icon icon="ep:download" class="mr-5px" /> 导出Excel</el-button>
  </ContentWrap>
  <ContentWrap>
    <div class="container" v-loading="loading">
      <!-- 晨配车辆到月台时间 -->
      <div class="table-container">
        <div class="table-header">晨配车辆到月台时间</div>
        <div class="table-row header">
          <div class="cell time-cell">序号</div>
          <div class="cell time-cell">时间</div>
          <div class="cell stores-head">代表门店(发车顺序号)</div>
        </div>
        <div class="table-row" v-for="(row, index) in morningData" :key="index">
          <div class="cell time-cell">{{ row.seq }}</div>
          <div class="cell time-cell">
            <!-- <span v-if="!isEditing">{{ row.time }}</span> -->
            <el-time-picker
              :disabled="!isEditing"
              format="HH:mm"
              v-model="row.time"
              :clearable="false"
              placeholder="请选择"
            />
            <!-- <input v-else type="time" v-model="row.time" /> -->
          </div>
          <div class="cell stores">
            <span class="store-cell" v-for="(store, idx) in row.info" :key="idx">
              <span v-if="store.storeName">{{ store.storeName }}({{ store.sort }})</span>
            </span>
          </div>
        </div>
      </div>

      <!-- 早配车辆到月台时间 -->
      <div class="table-container">
        <div class="table-header">早配车辆到月台时间</div>
        <div class="table-row header">
          <div class="cell time-cell">序号</div>
          <div class="cell time-cell">时间</div>
          <div class="cell stores-head">代表门店(发车顺序号)</div>
        </div>
        <div class="table-row" v-for="(row, index) in earlyData" :key="index">
          <div class="cell time-cell">{{ row.seq }}</div>
          <div class="cell time-cell">
            <!-- <span v-if="!isEditing">{{ row.time }}</span> -->
            <el-time-picker
              :disabled="!isEditing"
              format="HH:mm"
              v-model="row.time"
              placeholder="请选择"
            />
          </div>
          <div class="cell stores">
            <span class="store-cell" v-for="(store, idx) in row.info" :key="idx">
              <span v-if="store.storeName">{{ store.storeName }}({{ store.sort }})</span>
            </span>
          </div>
        </div>
      </div>

      <!-- 午配车辆到月台时间 -->
      <div class="table-container">
        <div class="table-header">午配车辆到月台时间</div>
        <div class="table-row header">
          <div class="cell time-cell">序号</div>
          <div class="cell time-cell">时间</div>
          <div class="cell stores-head">代表门店(发车顺序号)</div>
        </div>
        <div class="table-row" v-for="(row, index) in noonData" :key="index">
          <div class="cell time-cell">{{ row.seq }}</div>
          <div class="cell time-cell">
            <!-- <span v-if="!isEditing">{{ row.time }}</span> -->
            <el-time-picker
              :disabled="!isEditing"
              format="HH:mm"
              v-model="row.time"
              placeholder="请选择"
            />
          </div>
          <div class="cell stores">
            <span class="store-cell" v-for="(store, idx) in row.info" :key="idx">
              <span v-if="store.storeName">{{ store.storeName }}({{ store.sort }})</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  </ContentWrap>
</template>
<script setup>
import { ref } from 'vue'
import download from '@/utils/download'
import { DeliveryDockApi } from '@/api/delivery'

const isEditing = ref(false)
const loading = ref(false)
const message = useMessage() // 消息弹窗

const parseTime = (timeStr) => {
  const [hours, minutes] = timeStr ? timeStr.split(':').map(Number) : [0, 0]
  const date = new Date()
  date.setHours(hours)
  date.setMinutes(minutes)
  return date
}
// 晨配车辆到月台时间数据
const morningData = ref([])

// 早配车辆到月台时间数据
const earlyData = ref([])

// 午配车辆到月台时间数据
const noonData = ref([])
const formatTableData = (list, lineNum = 6) => {
   // 检查是否所有 info 都为空
  const allEmpty = list.every(item => !item.info || item.info.length === 0)

  if (allEmpty) {
    // 所有 info 都为空，默认填充每行 5 列空对象
    return list.map((item, index) => ({
      seq: index + 1,
      time: parseTime(item.time),
      info: Array(lineNum).fill({ storeName: '', sort: '' })
    }))
  }

  const maxLength = Math.max(...list.map(item => item.info?.length || 0))
  console.log('maxLength',maxLength);
  
  return list.map((item, index) => {
    const paddedInfo = [...(item.info || [])]
    if (paddedInfo.length < maxLength) {
      paddedInfo.push(...Array(maxLength - paddedInfo.length).fill({ storeName: '', sort: '' }))
    }

    return {
      seq: index + 1,
      time: parseTime(item.time),
      info: paddedInfo
    }
  })
}
const id = ref('')
const splitInfoByTime = (data, num) => {
  const { info = [], time = [] } = data || []

  return time.map((t, index) => {
    // 每行取 4 个 info
    const start = index * num
    const end = start + num
    const slicedInfo = info?.slice(start, end)

    return {
      time: t,
      info: slicedInfo
    }
  })
}
// 接口获取
const getData = async (el) => {
  loading.value = true
  try {
    const res = await DeliveryDockApi.getDeliveryDcok()
    console.log('获取配送对接口数据成功',res);
    const formatMorningData = splitInfoByTime(res.morningInfoList, 4)
    const formatEarlyData = splitInfoByTime(res.earlyInfoList, 6)
    const formatNoonData = splitInfoByTime(res.noonInfoList, 6)
    console.log('formatMorningData',formatNoonData);
    
    const morningList = formatTableData(formatMorningData, 4)
    const earlyList = formatTableData(formatEarlyData)
    const noonList = formatTableData(formatNoonData)
    id.value = res.id || ''
    // console.log('morningList',earlyList);
    
    morningData.value = morningList
    earlyData.value = earlyList
    noonData.value = noonList
    el && ElMessage.success('获取成功')
  } catch (error) {
    console.log(error)
  } finally {
    loading.value = false
  }
}
const handleCancel = () => {
  isEditing.value = false
  getData()
}
const hanldeEdit = async () => {
 
  if (isEditing.value) {
    // 保存时将时间统一转为 "HH:mm" 字符串格式
    const formatTime = (date) => {
      const hours = String(date.getHours()).padStart(2, '0')
      const minutes = String(date.getMinutes()).padStart(2, '0')
      return `${hours}:${minutes}`
    }
    // 处理 morningData
    const morningTime = [];
    morningData.value.forEach(row => { 
      const time = row.time instanceof Date ? formatTime(row.time) : row.time
      morningTime.push(time)
    })
    const earlyTime = []
    earlyData.value.forEach(row => { 
      const time = row.time instanceof Date ? formatTime(row.time) : row.time
      earlyTime.push(time)
    })
    const noonTime = []
    noonData.value.forEach(row => { 
      const time = row.time instanceof Date ? formatTime(row.time) : row.time
      noonTime.push(time)
    })
    console.log('数据', morningTime, earlyTime, noonTime);
    try {
      const params = {
        id: id.value || undefined,
        morningTime: morningTime ? morningTime.join(',') : '',
        earlyTime: earlyTime ? earlyTime.join(',') : '',
        noonTime: noonTime ? noonTime.join(',') : ''
      }
      const res = await DeliveryDockApi.updateDock(params)
      if (res) {
        ElMessage.success('保存成功')
        isEditing.value = !isEditing.value
      } else {
        ElMessage.error(res.message)
      }
    } catch (error) {
      console.log(error);
    }
  } else {
    isEditing.value = !isEditing.value
  }
  
}
const exportLoading = ref(false) // 导出的加载中
/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await DeliveryDockApi.exportDock({})
    download.excel(data, '物流车月台时间表.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}
onMounted(() => {
  getData()
})
</script>
<style scoped>
.container {
  width: 100%;
  font-family: Arial, sans-serif;
}

.table-container {
  margin-bottom: 20px;
  border: 1px solid #ddd;
  border-bottom: none;
  border-collapse: collapse;
  width: 100%;
}

.table-header {
  background-color: #4CAF50;
  color: white;
  padding: 8px;
  text-align: center;
  font-weight: bold;
}

.table-row {
  display: grid;
  grid-template-columns: 5% 10% 85%;
  border-bottom: 1px solid #ddd;
  align-items: center;
}

.table-row.header {
  background-color: #f2f2f2;
  font-weight: bold;
}

.cell {
  /* padding: 8px; */
  text-align: center;
}

.stores {
  display: flex;
  flex-wrap: wrap;
  height: 100%;
  align-items: center;
}

.time-cell {
  display: flex;
  justify-content: center;
  padding: 8px;
  border-right: 1px solid #ddd;
  height: 100%;
  align-items: center;
}
.store-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  border-right: 1px solid #ddd;
  padding: 8px;
  width: 200px;
  flex: 1;
}
</style>