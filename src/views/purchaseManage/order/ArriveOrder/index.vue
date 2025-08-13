<template>
  <Dialog v-model="dialogVisible" title="选择入库仓库" width="60%">
    <el-table v-loading="loading" :data="warehouseList" border style="width: 100%">
      <el-table-column prop="select" label="选择" width="60">
        <template #default="scope">
          <el-radio v-model="selectedWarehouse" :label="scope.row.warehouseNo">
            <span></span>
          </el-radio>
        </template>
      </el-table-column>
      <el-table-column prop="warehouseNo" label="库位编码" width="100" />
      <el-table-column prop="name" label="库位" width="200" />
      <el-table-column prop="description" label="备注" />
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
const selectedWarehouse = ref('');

// 模拟仓库数据
const warehouseList = ref([]);
const loading = ref(false);
const dialogVisible = ref(false);
// 获取仓库列表
const getOrderList = async () => {
  loading.value = true
  try {
    const res = await getWarehouse({
      pageNo: 1,
      pageSize: 100,
    })
    warehouseList.value = res.list
    loading.value = false
  } catch (error) {
    console.error('获取订单列表失败:', error)
    loading.value = false
  }
}
// 打开对话框
const openDialog = () => {
  selectedWarehouse.value = ''
  dialogVisible.value = true;
  getOrderList();
};
const emit = defineEmits(['select-warehouse'])

// 确认选择
const confirmSelection = () => {
  if (!selectedWarehouse.value) {
    ElMessage.warning('请选择入库仓库')
    return;
  }
  dialogVisible.value = false;
  emit('select-warehouse', selectedWarehouse.value)
};

// 暴露 openDialog 方法供外部调用
defineExpose({ openDialog });
</script>

<style scoped>
/* 自定义样式 */
</style>