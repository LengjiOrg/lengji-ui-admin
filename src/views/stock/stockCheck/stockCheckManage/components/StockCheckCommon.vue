<template>
  <section-title>基础信息</section-title>
  <ContentWrap>
    <el-form :inline="true" class="-mb-15px demo-form-inline" label-width="100">
      <el-form-item label="工单编号:">
        {{ detailForm?.planNo }}
      </el-form-item>
      <el-form-item label="盘点日期:">
        {{ detailForm?.planDate }}
      </el-form-item>
      <el-form-item label="盘点仓库:">
        {{ detailForm?.warehouseNames }}
      </el-form-item>
      <el-form-item label="启动盘点时间:">
        {{ detailForm?.countStartTime }}
      </el-form-item>
      <el-form-item label="盘点状态:">
        {{ detailForm?.stateName }}
      </el-form-item>
      <el-form-item label="审核状态:">
        {{ detailForm?.auditStatusName }}
      </el-form-item>
      <el-form-item label="备注:">
        {{ detailForm?.description }}
      </el-form-item>
    </el-form>
  </ContentWrap>
  <section-title>物料盘点明细</section-title>
  <div class="table-config-container">
    <ContentWrap class="table-config-content">
      <FilterForm
        v-model="columns"
        :items="columns"
        labelWidth="130"
        @submit="handleFilterSubmit"
        @reset="handleFilterReset"
      >
        <template #extraActions>
          <div>
            <el-button
              v-if="!isAuth"
              type="primary"
              plain
              @click="handleEdit"
              v-hasPermi="['sotck:stockCheckDetail:edit']"
              :disabled="String(detailForm.state) !== '18'"
            >
              <Icon icon="ep:edit" class="mr-5px" /> {{ isEditing ? '退出编辑' : '编辑' }}
            </el-button>
            <el-button
              :loading="exportLoading"
              type="success"
              plain
              v-hasPermi="['sotck:stockCheckDetail:export']"
              @click="handleExport"
            >
              <Icon icon="ep:download" class="mr-5px" /> 导出Excel
            </el-button>
          </div>
        </template>
      </FilterForm>
      <RightToolbar
        storage-key="purchaseOrderColumnSetting"
        class="config-btn"
        :columns="columns"
        @update:columns="handleUpdateColumns"
      />
      <el-table
        :key="tableKey"
        :default-sort="{ prop: 'returnDate', order: 'descending' }"
        :data="tableData"
        border
        ref="tableRef"
        class="draggable-table"
        style="width: 100%"
        v-loading="loading"
        :span-method="spanMethod"
        @sort-change="handleSortChange"
      >
        <el-table-column
          v-for="col in selectedColumns"
          :key="col.key"
          :prop="col.key"
          :label="col.label"
          :width="col.width || 110"
          :fixed="col.fixed"
          :class-name="col.className"
        >
          <template #default="{ row }" v-if="col.key === 'countQty' && isEditing">
            <el-input
              v-model="row.countQty"
              placeholder="请输入盘点数量"
              @blur="handleWarehouseChange(row)"
              style="width: 100%"
            />
          </template>
          <template #default="{ row }" v-else-if="col.key === 'countPiecesQty' && isEditing">
            <el-input
              v-model="row.countPiecesQty"
              placeholder="请输入盘点件数"
              @blur="handleWarehouseChange(row)"
              style="width: 100%"
            />
          </template>
          <template #default="{ row }" v-else-if="col.key === 'stateName'">
            <el-tag :type="TYPE_STATE_MAP[row.state]">
              {{ row.stateName || '-' }}
            </el-tag>
          </template>
          <template #default="{ row }" v-else>
            <template v-if="['quantity', 'piecesQty'].includes(col.key)">
              {{ row[col.key] ?? 0 }}
            </template>
            <template v-else>
              {{ row[col.key] || '-' }}
            </template>
          </template>
        </el-table-column>
      </el-table>
    </ContentWrap>
  </div>
  <template v-if="originProcessInstanceId || processInstanceId">
    <section-title>流程状态</section-title>
    <ContentWrap>
      <template v-for="(hisroryNodes, index) in histortyActivityNodesArr" :key="index">
        <ProcessInstanceTimeline :activity-nodes="hisroryNodes" />
      </template>

      <ProcessInstanceTimeline :activity-nodes="activityNodes" />
      <div class="b-t-solid border-t-1px border-[var(--el-border-color)]" v-if="isAuth">
        <!-- 操作栏按钮 -->
        <ProcessInstanceOperationButton
          ref="operationButtonRef"
          :process-instance="processInstance"
          :process-definition="processDefinition"
          :userOptions="userOptions"
          :normal-form-api="fApi"
          :writable-fields="writableFields"
          :validate-reject-hook="validateRejectHook"
          @reject-success="handleRejectSuccess"
          @audit-success="handleAuditSuccess"
        >
          <template #rejectForm>
            <el-form ref="rejectFormRef" :model="rejectReasonForm" :rules="rejectReasonFormRule">
              <el-form-item label="重新盘点仓库" required prop="warehouseNoList">
                <el-select
                  v-model="rejectReasonForm.warehouseNoList"
                  placeholder="请选择重新盘点仓库"
                  multiple
                  clearable
                  filterable
                  collapse-tags
                  collapse-tags-tooltip
                  :max-collapse-tags="3"
                  :max-collapse-tags-tooltip="3"
                  :max-collapse-tags-tooltip-text="3"
                >
                  <el-option
                    v-for="item in warehouseOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-form>
          </template>
        </ProcessInstanceOperationButton>
      </div>
    </ContentWrap>
  </template>
</template>
<script setup :name="isAuth ? 'stockCheckAudit' : 'stockCheckDetail'" lang="ts">
import { ref, reactive, watch, onMounted, nextTick, computed } from 'vue'
import type { FormRules } from 'element-plus'

import {
  queryCheckInfo,
  rejectStockCheckTask,
  updateCountingTask,
  queryCountingTask,
  getCountingTaskList,
  exportTaskList
} from '@/api/stock/materialStock/stockCheck'
import { useProcessInstance } from '@/hooks/useProcessInstance'
import { STATE_OPTIONS, TYPE_STATE_MAP } from '../constant'
import { useMessage } from '@/hooks/web/useMessage'
import download from '@/utils/download'
import { useRoute } from 'vue-router'
import ProcessInstanceOperationButton from '@/components/ProcessInstance/ProcessInstanceOperationButton.vue'

import { useLoadBaseData } from '@/views/purchaseManage/order/useLoadBaseData'

const props = defineProps<{ isAuth: boolean }>()

const { loadAllBaseData } = useLoadBaseData()

interface RuleForm {
  warehouseNoList: string[]
}

// 定义表格行数据类型
interface TableRowData {
  warehouseNo: string
  warehouseName: string
  stateName: string
  state: string
  materialCode: string
  materialName: string
  batchNum: string
  supplierName: string
  brand: string
  model: string
  spec: string
  origin: string
  quantity: number
  unitName: string
  piecesQty: number
  piecesUnitName: string
  countQty: number
  countPiecesQty: number
  operatorId: string
  scaleCode: string
  countTime: string
  [key: string]: any
}

// 使用 useRoute 获取路由信息
const route = useRoute()

// 表格数据
const tableData = ref<TableRowData[]>([])
const exportLoading = ref(false) // 导出的加载中
const queryParams = ref({})
const loading = ref(false) // 表格加载状态
const isEditing = ref(false) // 编辑状态
const message = useMessage()
const rejectFormRef = ref()
const warehouseOptions = ref<{ label: string; value: string }[]>([])

// 强制重新渲染的计算属性
const tableKey = computed(() => `table-${isEditing.value ? 'edit' : 'view'}-${Date.now()}`)

const detailForm = reactive({
  planNo: '',
  planDate: '',
  warehouseNames: '',
  countStartTime: '',
  stateName: '',
  auditStatusName: '',
  state: '',
  description: ''
})

const rejectReasonForm = reactive({
  warehouseNoList: ''
})

const rejectReasonFormRule = reactive<FormRules<RuleForm>>({
  warehouseNoList: [
    {
      type: 'array',
      required: true,
      message: '重新盘点仓库不能为空',
      trigger: 'change'
    }
  ]
})

const processInstanceId = ref('')
const originProcessInstanceId = ref('')
const {
  processInstance,
  processDefinition,
  operationButtonRef,
  activityNodes,
  userOptions,
  fApi,
  writableFields,
  getApprovalDetail,
  initUserOptions,
  histortyActivityNodesArr,
  getHistoryApprovalDetail
} = useProcessInstance()

// 原始列定义
const columns = ref([
  {
    key: 'warehouseNo',
    label: '仓库编号',
    width: 180,
    showSearch: true,
    searchType: 'input',
    searchValue: 'warehouseNo'
  },
  {
    key: 'warehouseName',
    label: '仓库名称',
    width: 120,
    showSearch: true,
    searchType: 'input',
    searchValue: 'warehouseName'
  },
  {
    key: 'stateName',
    label: '仓库盘点状态',
    width: 120,
    showSearch: true,
    searchType: 'select',
    searchValue: 'state',
    options: STATE_OPTIONS.filter((item) => item.value !== '20')
  },
  {
    key: 'materialCode',
    label: '物料编码',
    width: 120,
    showSearch: true,
    searchType: 'input',
    searchValue: 'materialCode'
  },

  {
    key: 'materialName',
    label: '物料名称',
    width: 160,

    showSearch: true,
    searchType: 'input',
    searchValue: 'materialName'
  },
  {
    key: 'batchNum',
    label: '物料批次号',
    width: 220,

    showSearch: true,
    searchType: 'input',
    searchValue: 'batchNum'
  },
  {
    key: 'supplierName',
    label: '供应商',
    width: 220,

    showSearch: true,
    searchType: 'input',
    searchValue: 'supplierName'
  },
  {
    key: 'brand',
    label: '品牌',
    width: 120,
    showSearch: true,
    searchType: 'select',
    searchValue: 'brand'
  },
  {
    key: 'model',
    label: '型号',
    width: 120,
    showSearch: true,
    searchType: 'select',
    searchValue: 'model'
  },
  {
    key: 'spec',
    label: '规格',
    width: 120,
    showSearch: true,
    searchType: 'select',
    searchValue: 'spec'
  },
  {
    key: 'origin',
    label: '产地',
    width: 120,
    showSearch: true,
    searchType: 'select',
    searchValue: 'origin'
  },
  {
    key: 'quantity',
    label: '库存数量',
    width: 120
  },
  {
    key: 'unitName',
    label: '数量单位',
    width: 120
  },
  {
    key: 'piecesQty',
    label: '库存件数',
    width: 120
  },
  {
    key: 'piecesUnitName',
    label: '件数单位',
    width: 120
  },

  {
    key: 'countQty',
    label: '盘点数量',
    width: 90,
    fixed: 'right',
    className: 'yellowBg'
  },
  {
    key: 'countPiecesQty',
    label: '盘点件数',
    width: 90,
    fixed: 'right',
    className: 'yellowBg'
  },

  {
    key: 'operatorId',
    label: '操作员',
    width: 100,
    fixed: 'right',
    className: 'yellowBg'
  },
  {
    key: 'scaleCode',
    label: '秤编号',
    width: 120,
    fixed: 'right',
    className: 'yellowBg'
  },
  {
    key: 'countTime',
    label: '盘点时间',
    width: 180,
    fixed: 'right',
    className: 'yellowBg'
  }
])

// 获取列表
const getList = async () => {
  loading.value = true
  try {
    const id = route.query.id as string
    const res = await queryCheckInfo(id)
    detailForm.planNo = res.planNo
    detailForm.planDate = res.planDate
    detailForm.warehouseNames = res.warehouseNames
    detailForm.countStartTime = res.countStartTime
    detailForm.stateName = res.stateName
    detailForm.auditStatusName = res.auditStatusName
    detailForm.state = res.state
    detailForm.description = res.description
    processInstanceId.value = res.processInstanceId
    originProcessInstanceId.value = res.originProcessInstanceId
    tableData.value = res.detailsRespVOList.sort((a, b) => {
      return a.warehouseNo.localeCompare(b.warehouseNo)
    })
    loading.value = false
    // 获取重新盘点仓库选项
    if (res.warehouseNames && res.warehouseNos) {
      const tempNames = res.warehouseNames.split(',')
      const tempNos = res.warehouseNos.split(',')
      for (let i = 0; i < tempNames.length; i++) {
        warehouseOptions.value.push({
          label: tempNames[i],
          value: tempNos[i]
        })
      }
    }
  } catch (error: any) {
    message.error(error.message)
    loading.value = false
  }
}

// 获取任务列表
const getTaskList = async () => {
  const params = {
    ...queryParams.value,
    planNo: detailForm.planNo
  }
  const res = await getCountingTaskList(params)
  tableData.value = res.sort((a, b) => {
    return a.warehouseNo.localeCompare(b.warehouseNo)
  })
}

// 筛选提交
const handleFilterSubmit = (formData) => {
  queryParams.value = formData
  getTaskList()
}

// 筛选重置
const handleFilterReset = (formData) => {
  queryParams.value = formData
  getTaskList()
}

const selectedColumns = ref(columns.value)

const handleUpdateColumns = (newColumns: any[]) => {
  selectedColumns.value = newColumns.filter((col) => col.visible)
}

// 处理排序变化
const handleSortChange = ({ prop, order }: { prop: string; order: string }) => {
  if (!order) {
    // 如果没有排序，恢复原始数据
    getList()
    return
  }

  // #TODO  排序逻辑未处理
}

const spanMethod = ({
  rowIndex,
  columnIndex
}: {
  row: TableRowData
  column: any
  rowIndex: number
  columnIndex: number
}) => {
  // 获取需要合并的列索引
  const warehouseNoIndex = selectedColumns.value.findIndex((col) => col.key === 'warehouseNo')
  const warehouseNameIndex = selectedColumns.value.findIndex((col) => col.key === 'warehouseName')
  const stateNameIndex = selectedColumns.value.findIndex((col) => col.key === 'stateName')

  // 检查当前列是否需要合并
  if (
    columnIndex === warehouseNoIndex ||
    columnIndex === warehouseNameIndex ||
    columnIndex === stateNameIndex
  ) {
    const currentRow = tableData.value[rowIndex]
    const currentWarehouseNo = currentRow.warehouseNo

    // 计算相同仓库编号的行数
    let rowspan = 1
    let colspan = 1

    // 向上查找相同仓库编号的行数
    for (let i = rowIndex - 1; i >= 0; i--) {
      if (tableData.value[i].warehouseNo === currentWarehouseNo) {
        rowspan++
      } else {
        break
      }
    }

    // 向下查找相同仓库编号的行数
    for (let i = rowIndex + 1; i < tableData.value.length; i++) {
      if (tableData.value[i].warehouseNo === currentWarehouseNo) {
        rowspan++
      } else {
        break
      }
    }

    // 如果是第一行相同仓库编号的数据，则显示合并
    if (rowspan > 1) {
      // 检查当前行是否是相同仓库编号的第一行
      let isFirstRow = true
      for (let i = rowIndex - 1; i >= 0; i--) {
        if (tableData.value[i].warehouseNo === currentWarehouseNo) {
          isFirstRow = false
          break
        }
      }

      if (isFirstRow) {
        return {
          rowspan: rowspan,
          colspan: colspan
        }
      } else {
        return {
          rowspan: 0,
          colspan: 0
        }
      }
    }
  }

  return {
    rowspan: 1,
    colspan: 1
  }
}

const validateRejectHook = async () => {
  return await rejectFormRef.value.validate()
}

const handleRejectSuccess = async () => {
  await rejectStockCheckTask({
    processInstanceId: processInstanceId.value,
    warehouseNoList: rejectReasonForm.warehouseNoList
  })
  getList()
}

const handleAuditSuccess = () => {
  // 审批通过后，刷新基础数据和流程数据
  getList()
  getApprovalDetail(processInstanceId.value)
}

// 处理编辑按钮点击
const handleEdit = async () => {
  if (isEditing.value) {
    // 退出模式
    isEditing.value = false
  } else {
    // 编辑模式
    isEditing.value = true
    message.info('已进入编辑模式，请修改盘点仓库')
  }
  // 等待DOM更新
  await nextTick()
}

// 处理盘点仓库变化
const handleWarehouseChange = async (row: TableRowData) => {
  try {
    // 这里调用API更新数据
    await updateCountingTask({
      id: row.id,
      countQty: row.countQty,
      countPiecesQty: row.countPiecesQty
    })

    message.success('盘点仓库更新成功')
  } catch (error) {
    message.error('盘点仓库更新失败')
  } finally {
    const res = await queryCountingTask(row.id)
    row.countQty = res.countQty
    row.countPiecesQty = res.countPiecesQty
    row.countTime = res.countTime
    row.operatorId = res.operatorId
    row.scaleCode = res.scaleCode
  }
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await exportTaskList({ ...queryParams.value, planNo: detailForm.planNo })
    download.excel(data, '物料盘点明细.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

// 格式化品牌、规格、产地和型号搜索选项
const formatBrandAndModelSearch = (map) => {
  columns.value?.forEach((item) => {
    if (item.key === 'model') {
      item.options = map.model
    }
    if (item.key === 'brand') {
      item.options = map.brand
    }
    if (item.key === 'spec') {
      item.options = map.spec
    }
    if (item.key === 'origin') {
      item.options = map.origin
    }
  })
}

watch(
  () => processInstanceId.value,
  (newVal) => {
    if (newVal) {
      getApprovalDetail(newVal)
      initUserOptions()
    }
  }
)

watch(
  () => originProcessInstanceId.value,
  (newVal) => {
    if (newVal && newVal.length > 0) {
      const ids = newVal.split(',')
      for (let id of ids) {
        id && getHistoryApprovalDetail(id)
      }
    }
  }
)

onMounted(() => {
  // 获取品牌、规格、产地和型号选项列表
  loadAllBaseData().then((res) => {
    formatBrandAndModelSearch(res)
  })
  getList()
})
</script>

<style scoped>
.config-btn {
  float: right;
  margin-bottom: 10px;
}

.box-card {
  width: 48%;
}

.card-header {
  font-weight: bold;
}

:deep(.el-table th) {
  text-align: center !important;
}

:deep(.el-table th .cell) {
  justify-content: center;
}

:deep(.el-table .cell) {
  display: flex;
  justify-content: center;
  align-items: center;
}

.draggable-table {
  margin-bottom: 20px;
}

.draggable-table :deep(.blue-background-class) {
  background: #f0f9eb;
}

:deep(.yellowBg) {
  background: #fdf6ec !important;
}
</style>
