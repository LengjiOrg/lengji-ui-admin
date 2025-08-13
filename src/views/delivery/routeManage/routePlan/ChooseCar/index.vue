<template>
  <Dialog v-model="dialogVisible" title="选择物流车" width="30%">
    <el-input
      v-model="searchKeyword"
      placeholder="请输入"
      clearable
      style="margin-bottom: 10px;"
    />
    <el-table
      height="400"
      v-loading="loading"
      :data="filteredWarehouseList"
      :row-key="getRowKey"
      border style="width: 100%">
      <el-table-column prop="select" label="选择" width="60">
        <template #default="scope">
          <el-radio v-model="selectedWarehouse" :label="scope.row.driver+'/'+scope.row.plateNumber">
            <span></span>
          </el-radio>
        </template>
      </el-table-column>
      <el-table-column prop="driver" label="驾驶员"/>
      <el-table-column prop="plateNumber" label="车牌号" />
      <el-table-column prop="phone" label="联系电话" />
    </el-table>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmSelection">确定</el-button>
      </span>
    </template>
  </Dialog>
</template>

<script setup>
import { ref } from 'vue';
// import {
//   getWarehouse
// } from '@/api/purchase'
import { LogisticsVehicleApi } from '@/api/delivery'

const props = defineProps({
  chooseCarItem: {
    type: String,
    default: ''
  },
})
const selectedWarehouse = ref([]);
const getRowKey = (row) => {
  return row.id
}
// 模拟仓库数据
const warehouseList = ref([]);
const loading = ref(false);
const dialogVisible = ref(false);
// 获取仓库列表
const getOrderList = async () => {
  loading.value = true
  try {
    const res = await LogisticsVehicleApi.getLogisticsVehiclePage({
      pageNo: 1,
      pageSize: 100,
      choosePage: false
    })
    warehouseList.value = res.list
    loading.value = false
  } catch (error) {
    console.error('获取订单列表失败:', error)
    loading.value = false
  }
  selectedWarehouse.value = props.chooseCarItem || ''
}
const searchKeyword = ref('') // 搜索关键词
// 过滤后的列表
const filteredWarehouseList = computed(() => {
  if (!searchKeyword.value.trim()) {
    return warehouseList.value
  }

  const keyword = searchKeyword.value.toLowerCase()

  return warehouseList.value.filter(item => {
    return (
      item.driver?.toString().toLowerCase().includes(keyword) ||
      item.plateNumber?.toLowerCase().includes(keyword) ||
      item.phone?.toLowerCase().includes(keyword)
    )
  })
})
// 打开对话框
const openDialog = () => {
  selectedWarehouse.value = props.chooseCarItem || ''
  dialogVisible.value = true;
  searchKeyword.value = ''
  getOrderList();
};
const emit = defineEmits(['select-stroe'])
// 根据id找对应的元素
const findItemById = (item1) => {
  // 根据/分割字符串
  const plateNumber = item1.split('/')?.[1]
  const driver = item1.split('/')?.[0]
  const val = warehouseList.value.find(item => (item.plateNumber == plateNumber && item.driver == driver))
  return val
}
// 确认选择
const confirmSelection = () => {
  if (!selectedWarehouse.value) {
    ElMessage.warning('请选择门店')
    return;
  }
  dialogVisible.value = false;
  
  emit('select-stroe', findItemById(selectedWarehouse.value))
};

// 暴露 openDialog 方法供外部调用
defineExpose({ openDialog });
</script>

<style scoped>
/* 自定义样式 */
</style>