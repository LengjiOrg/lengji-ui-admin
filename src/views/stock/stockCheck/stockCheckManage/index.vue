<template>
  <div class="table-config-container">
    <ContentWrap>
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
              type="primary"
              plain
              @click="addCheck"
              v-hasPermi="['sotck:stockCheckManage:add']"
            >
              <Icon icon="ep:plus" class="mr-5px" /> 新建
            </el-button>
            <el-button
              :loading="exportLoading"
              type="success"
              plain
              v-hasPermi="['sotck:stockCheckManage:export']"
              @click="handleExport"
            >
              <Icon icon="ep:download" class="mr-5px" /> 导出Excel
            </el-button>
          </div>
        </template>
      </FilterForm>
    </ContentWrap>
    <ContentWrap class="table-config-content">
      <RightToolbar
        storage-key="purchaseOrderColumnSetting"
        class="config-btn"
        :columns="columns"
        @update:columns="handleUpdateColumns"
      />
      <el-table
        :default-sort="{ prop: 'returnDate', order: 'descending' }"
        :data="tableData"
        border
        ref="tableRef"
        class="draggable-table"
        style="width: 100%"
        :row-key="getRowKey"
        v-loading="loading"
        @sort-change="handleSortChange"
      >
        <el-table-column
          v-for="col in selectedColumns"
          :key="col.key"
          :prop="col.key"
          :label="col.label"
          :width="col.width || 110"
          :fixed="col.fixed"
        >
          <template #default="{ row }" v-if="col.render">
            <component :is="() => col.render(h, { row })" />
          </template>
          <template #default="{ row }" v-else-if="col.key === 'stateName'">
            <el-tag :type="TYPE_STATE_MAP[row.state]">
              {{ row.stateName || '-' }}
            </el-tag>
          </template>
          <template #default="{ row }" v-else-if="col.key === 'auditStatusName'">
            <el-tag :type="TYPE_STATE_MAP[row.auditStatus]">
              {{ row.auditStatusName || '-' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
      <Pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </ContentWrap>
  </div>
  <CreateForm ref="createFormRef" @success="getList" />
</template>
<script setup name="stockCheckManage" lang="ts">
import { ref, h, onMounted, onUnmounted } from 'vue'
import {
  getCheckList,
  exportCheckList,
  deleteCheck,
  startCheck,
  cancelCheck
} from '@/api/stock/materialStock/stockCheck'
import download from '@/utils/download'
import CreateForm from './CreateForm/index.vue'
import { WarehouseApi } from '@/api/base/warehouse'
import router from '@/router'
import { checkPermi } from '@/utils/permission'

import { TYPE_STATE_MAP, STATE_OPTIONS, AUTH_OPTIONS } from './constant'
const { t } = useI18n() // 国际化

const createFormRef = ref<any>(null)

let pollingTimer: any = null

const handleArrive = (type, row) => {
  if (type === 'auth') {
    router.push({ name: 'stockCheckAudit', query: { id: row.id, type: type } })
  } else {
    router.push({ name: 'stockCheckDetail', query: { id: row.id, type: type } })
  }
}

// 原始列定义
const columns = ref([
  {
    key: 'planNo',
    label: '工单编号',
    showSearch: true,
    searchType: 'input',
    searchValue: 'planNo',
    width: 180
  },
  {
    key: 'planDate',
    label: '盘点日期',
    showSearch: true,
    searchType: 'dateRange',
    searchValue: 'planDate',
    width: 120
  },
  {
    key: 'warehouseNames',
    label: '盘点仓库',
    showSearch: true,
    searchType: 'select',
    searchValue: 'warehouseNo',
    width: 120
  },
  {
    key: 'countStartTime',
    label: '启动盘点时间',
    showSearch: true,
    searchType: 'dateTimeRange',
    searchValue: 'countStartTime',
    width: 200
  },

  {
    key: 'stateName',
    label: '盘点状态',
    showSearch: true,
    searchType: 'select',
    searchValue: 'state',
    options: STATE_OPTIONS,
    width: 160
  },
  {
    key: 'auditStatusName',
    label: '审核状态',
    showSearch: true,
    searchType: 'select',
    searchValue: 'auditStatus',
    options: AUTH_OPTIONS,
    width: 160
  },
  {
    key: 'description',
    label: '备注',
    width: 180
  },
  {
    key: 'creator',
    label: '创建人',
    width: 100
  },
  {
    key: 'createTime',
    label: '创建时间',
    width: 200
  },
  {
    key: 'updater',
    label: '修改人',
    width: 100
  },

  {
    key: 'updateTime',
    label: '修改时间',
    width: 200
  },

  {
    key: 'operation',
    label: '操作',
    width: 230,
    fixed: 'right',
    render: (h, params) => {
      let baseBtns: any[] = []

      // 只有state为17或20时才显示"启动盘点"按钮、"编辑"按钮
      if (String(params.row.state) === '17' || String(params.row.state) === '20') {
        // 检查权限后添加按钮
        if (checkPermi(['sotck:stockCheckManage:start'])) {
          baseBtns.push(
            h(
              ElButton,
              {
                type: 'primary',
                link: true,
                onClick: () => handleStart(params.row.id)
              },
              '启动盘点'
            )
          )
        }
        if (checkPermi(['sotck:stockCheckManage:edit'])) {
          baseBtns.push(
            h(
              ElButton,
              {
                type: 'primary',
                link: true,
                onClick: () => createFormRef.value.open('update', params.row)
              },
              '编辑'
            )
          )
        }
      }
      // 只有盘点中，state为18时才显示"取消盘点"按钮， 已盘点，审批中时， state为19，auditStatus为1时才显示"审核"按钮
      if (
        String(params.row.state) === '18' ||
        (String(params.row.state) === '19' && String(params.row.auditStatus) === '1')
      ) {
        if (checkPermi(['sotck:stockCheckManage:cancel'])) {
          baseBtns.push(
            h(
              ElButton,
              {
                type: 'primary',
                link: true,
                onClick: () => handleCancel(params.row.id)
              },
              '取消盘点'
            )
          )
        }
      }

      // 已盘点后，才能审核
      if (
        String(params.row.state) === '19' &&
        String(params.row.auditStatus) !== '2' &&
        params.row.auditButtonFlag
      ) {
        if (checkPermi(['sotck:stockCheckManage:audit'])) {
          baseBtns.push(
            h(
              ElButton,
              {
                type: 'primary',
                link: true,
                onClick: () => handleArrive('auth', params.row)
              },
              '审核'
            )
          )
        }
      }
      if (checkPermi(['sotck:stockCheckManage:detail'])) {
        baseBtns.push(
          h(
            ElButton,
            {
              type: 'primary',
              link: true,
              onClick: () => handleArrive('detail', params.row)
            },
            '详情'
          )
        )
      }
      // 只有state为17或20时才显示"删除"按钮
      if (String(params.row.state) === '17' || String(params.row.state) === '20') {
        if (checkPermi(['sotck:stockCheckManage:delete'])) {
          baseBtns.push(
            h(
              ElButton,
              {
                type: 'danger',
                link: true,
                onClick: () => handleDelete(params.row.id)
              },
              '删除'
            )
          )
        }
      }

      return h('div', baseBtns)
    }
  }
])
const total = ref(0)
const message = useMessage()
const currentPage = ref(1)
const pageSize = ref(10)
// 表格数据
const tableData = ref([])
const exportLoading = ref(false) // 导出的加载中
const queryParams = ref({})
const loading = ref(false) // 表格加载状态

const selectedColumns = ref(columns.value)

const handleUpdateColumns = (newColumns) => {
  selectedColumns.value = newColumns.filter((col) => col.visible)
}
const getRowKey = (row) => {
  return row.detailsId
}

const getWarehouseOptions = async () => {
  const res = await WarehouseApi.getWarehousePage({})
  const tempOptions = res.list.map((item) => ({
    label: item.name,
    value: item.warehouseNo
  }))
  columns.value.forEach((item) => {
    if (item.key === 'warehouseNames') {
      item.options = tempOptions
    }
  })
}

// 启动轮询
const startPolling = () => {
  // 清除之前的轮询
  stopPolling()
  // 每2分钟调用一次getList
  pollingTimer = setInterval(() => {
    getList()
  }, 120000) // 120000ms = 2分钟
}

// 停止轮询
const stopPolling = () => {
  if (pollingTimer) {
    clearInterval(pollingTimer)
    pollingTimer = null
  }
}

// 获取列表
const getList = async () => {
  loading.value = true
  try {
    const res = await getCheckList({
      ...queryParams.value,
      pageNo: currentPage.value,
      pageSize: pageSize.value
    })
    tableData.value = res.list
    total.value = res.total
    loading.value = false
  } catch (error: any) {
    ElMessage.error(error.message)
    loading.value = false
  }
}

const handleSizeChange = (val) => {
  pageSize.value = val
  getList()
}
const handleCurrentChange = (val) => {
  currentPage.value = val
  getList()
}

// 筛选提交
const handleFilterSubmit = (formData) => {
  currentPage.value = 1

  const { planDate, countStartTime, ...params } = formData

  queryParams.value = {
    ...params,
    planDateStart: planDate?.[0],
    planDateEnd: planDate?.[1],
    countStartTimeStart: countStartTime?.[0],
    countStartTimeEnd: countStartTime?.[1]
  }
  getList()
}

// 筛选重置
const handleFilterReset = (formData) => {
  currentPage.value = 1
  queryParams.value = formData
  getList()
}

/** 新建按钮操作 */
const addCheck = () => {
  createFormRef.value.open()
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await exportCheckList(queryParams.value)
    download.excel(data, '仓库盘点列表.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}
/** 启动盘点按钮操作 */
const handleStart = async (id) => {
  try {
    // 启动盘点的二次确认
    await message.confirm('确定启动当前盘点计划？')
    // 发起盘点
    await startCheck(id)
    message.success('启动盘点成功')
    // 刷新列表
    await getList()
  } catch (error: any) {
    console.error(error.message)
  }
}

/** 取消盘点按钮操作 */
const handleCancel = async (id) => {
  try {
    // 取消盘点的二次确认
    await message.delConfirm('确定取消当前盘点计划？')
    // 取消盘点
    await cancelCheck(id)
    message.success('取消盘点成功')
    // 刷新列表
    await getList()
  } catch (error: any) {
    console.error(error.message)
  }
}

/** 删除按钮操作 */
const handleDelete = async (id) => {
  try {
    // 删除的二次确认
    await message.delConfirm('确定删除当前盘点计划?')
    // 发起删除
    await deleteCheck(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch (error: any) {
    console.error(error.message)
  }
}

// 处理排序变化
const handleSortChange = ({ prop, order }) => {
  if (!order) {
    // 如果没有排序，恢复原始数据
    getList()
    return
  }

  // 前端排序
  tableData.value.sort((a, b) => {
    const aValue = a[prop]
    const bValue = b[prop]

    // 处理日期类型
    if (
      prop === 'returnDate' ||
      prop === 'deliveryDate' ||
      prop === 'updateTime' ||
      prop === 'createTime'
    ) {
      return order === 'ascending'
        ? new Date(aValue).getTime() - new Date(bValue).getTime()
        : new Date(bValue).getTime() - new Date(aValue).getTime()
    }

    // 处理数字类型
    if (
      [
        'orderQuantity',
        'orderPiecesQty',
        'deliveryActualQty',
        'deliveryActualPiecesQty',
        'stockQty',
        'stockPiecesQty',
        'quantity',
        'piecesQty',
        'actualQty',
        'actualPiecesQty'
      ].includes(prop)
    ) {
      return order === 'ascending'
        ? Number(aValue) - Number(bValue)
        : Number(bValue) - Number(aValue)
    }

    // 处理字符串类型
    return order === 'ascending'
      ? String(aValue).localeCompare(String(bValue))
      : String(bValue).localeCompare(String(aValue))
  })
}

onMounted(async () => {
  // 获取参控股选项列表
  await getWarehouseOptions()

  getList()
  // 启动轮询
  startPolling()
})

// 组件卸载时清除轮询
onUnmounted(() => {
  stopPolling()
})
</script>

<style scoped>
.receive-notification-container {
  display: flex;
  justify-content: space-between;
}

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

:deep(.inStockQuantity) {
  background: #f0f9eb !important;
}

:deep(.buleBg) {
  background: #ebf3ff !important;
}

:deep(.yellowBg) {
  background: #fdf6ec !important;
}

:deep(.warning) {
  background: var(--el-color-warning-light-5) !important;
}
</style>
