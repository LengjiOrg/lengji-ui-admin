<template>
  <Dialog title="出库申请单详情" v-model="dialogVisible" width="60%">
    <div class="base-info">
      <section-title>基础信息</section-title>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="出库申请单号：">
            <span>{{ formData.requisitionNo }}</span> 
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="计划出库日期：">
            <span>{{ formData.businessDate }}</span> 
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="单据状态：">
            <!-- <span>{{ formData.stateName || '-' }}</span>  -->
            <ElTag :type="props.stateMap[formData.state]">{{ formData.stateName || '-' }}</ElTag>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="出库类型：">
            <span>{{ formData.requisitionTypeName || '-' }}</span> 
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="申请部门：">
            <span>{{ formData.applicantDepartmentName || '-' }}</span> 
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="备注：">
            <span>{{ formData.memo }}</span> 
          </el-form-item>
        </el-col>
      </el-row>
    </div>
    <div class="base-info">
      <section-title>物料出库信息</section-title>
      <el-table
        :data="outList"
        border
        style="width: 100%"
      >
        <el-table-column prop="materialCode" label="物料编码" />
        <el-table-column prop="materialName" label="物料名称" />
        <el-table-column prop="plannedQty" label="申请数量" />
        <el-table-column prop="plannedPiecesQty" label="申请件数" />
        <el-table-column prop="actualQty" label="实称数量">
          <template #default="{ row }">
            {{ row.actualQty || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="unitName" label="数量单位">
          <template #default="{ row }">
            {{ row.unitName || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="actualPiecesQty" label="实称件数">
          <template #default="{ row }">
            {{ row.actualPiecesQty || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="piecesUnitName" label="件数单位">
          <template #default="{ row }">
            {{ row.piecesUnitName || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="scaleCode" label="是否完结">
          <template #default="scope">
            <el-tag v-show="scope.row.storeStatusName" class="ml-2" :type="scope.row.storeStatus == 6 ? 'primaty' : 'success'">
              {{ scope.row.storeStatusName }}</el-tag>
            <span v-show="!scope.row.storeStatusName">-</span>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div class="base-info table-info">
      <section-title>出库记录</section-title>
      <el-table
        :data="outDetails"
        border
        style="width: 100%"
      >
        <el-table-column prop="weighTime" label="称重时间" />
        <el-table-column prop="materialCode" label="物料编码" />
        <el-table-column prop="materialName" label="物料名称" />
        <el-table-column prop="warehouse" label="出库仓库" />
        <el-table-column prop="warehouseNo" label="仓库编码">
          <template #default="{ row }">
            {{ row.warehouseNo || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="batchNum" width="120" label="物料批次号" />
        <el-table-column prop="quantity" label="数量" />
        <el-table-column prop="unitName" label="数量单位">
          <template #default="{ row }">
            {{ row.unitName || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="piecesQty" label="件数" />
        <el-table-column prop="piecesUnitName" label="件数单位">
          <template #default="{ row }">
            {{ row.piecesUnitName || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="scaleCode" label="称编码">
          <template #default="{ row }">
            {{ row.scaleCode || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="userNo" label="人员编码">
          <template #default="{ row }">
            {{ row.userNo || '-' }}
          </template>
        </el-table-column>
      </el-table>
    </div>
    <template #footer>
      <div class="dialog-footer text-center">
        <el-button @click="dialogVisible = false">返回</el-button>
      </div>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { reactive } from 'vue'
import { useMessage } from '@/hooks/web/useMessage'
import { getOut } from '@/api/stock/outStock'

const dialogVisible = ref(false) // 弹窗的是否展示
const formData = reactive({})
const outList = ref([]) // 出库物料列表
const outDetails = ref([]) // 出库称重明细列表
const props = defineProps({
  stateMap: {
    type: Array,
  }
})
/** 打开弹窗 */
const open = async (id: number) => {
  dialogVisible.value = true
  if (id) {
    try {
      console.log('id', id);
      
      const values = await getOut({id})
      const items = {
        ...values,
      }
      Object.assign(formData, items);
      outList.value = values.detailsList || []
      outDetails.value = values.recordsList || []
    } finally {
    }
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

</script>
<style scoped>
.table-info {
  margin-top: 20px;
}
</style>