<template>
  <Dialog v-model="dialogVisible" title="选择门店" width="30%">
    <el-input
      v-model="searchKeyword"
      placeholder="请输入门店编码或名称"
      clearable
      style="margin-bottom: 10px;"
    />
    <el-table
      v-loading="loading"
      :data="filteredWarehouseList"
      :row-key="getRowKey"
      @selection-change="handleSelectionChange"
      height="400"
      border style="width: 100%">
      <el-table-column type="selection" :reserve-selection="true" width="55" />
      <el-table-column prop="storeCode" label="门店编码"/>
      <el-table-column prop="storeName" label="店名" />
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
import {
  getWarehouse
} from '@/api/purchase'
import {
  queryStoreList,
  exportStore,
  delStore,
} from '@/api/base/shop'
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
    const res = await queryStoreList({})
    warehouseList.value = res
    loading.value = false
  } catch (error) {
    console.error('获取订单列表失败:', error)
    loading.value = false
  }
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
      item.storeCode?.toString().toLowerCase().includes(keyword) ||
      item.storeName?.toLowerCase().includes(keyword)
    )
  })
})
const handleSelectionChange = (selection) => {
  selectedWarehouse.value = selection;
}
// 打开对话框
const openDialog = () => {
  selectedWarehouse.value = ''
  dialogVisible.value = true;
  getOrderList();
};
const emit = defineEmits(['select-stroe'])

// 确认选择
const confirmSelection = () => {
  if (!selectedWarehouse.value) {
    ElMessage.warning('请选择门店')
    return;
  }
  dialogVisible.value = false;
  emit('select-stroe', selectedWarehouse.value)
};

// 暴露 openDialog 方法供外部调用
defineExpose({ openDialog });
</script>

<style scoped>
/* 自定义样式 */
</style>