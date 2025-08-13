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
              @click="handleAdd"
              v-hasPermi="['produce:producePlanReceivePlan:add']"
            >
              <Icon icon="ep:plus" class="mr-5px" /> 新建
            </el-button>
            <el-button
              :loading="exportLoading"
              type="success"
              plain
              v-hasPermi="['produce:producePlanReceivePlan:export']"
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
            <el-tag :type="row.state === '22' ? 'primary' : 'success'">
              {{ row.stateName || '-' }}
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
</template>
<script setup name="receivePlan" lang="ts">
import { ref, h } from 'vue'
import {
  getReceivePlanList,
  exportReceivePlan,
  deleteReceivePlan,
  submitReceivePlan,
  recallReceivePlan
} from '@/api/produce/receivePlan'
import { checkPermi } from '@/utils/permission'
import router from '@/router'
import download from '@/utils/download'

const { t } = useI18n() // 国际化

// 原始列定义
const columns = ref([
  {
    key: 'curDate',
    label: '今日日期',
    showSearch: true,
    searchType: 'dateRange',
    searchValue: 'curDate',
    width: 160
  },
  {
    key: 'productionDate',
    label: '生产日期',
    showSearch: true,
    searchType: 'dateRange',
    searchValue: 'productionDate',
    width: 160
  },
  {
    key: 'requisitionDate',
    label: '领料日期',
    showSearch: true,
    searchType: 'dateRange',
    searchValue: 'requisitionDate',
    width: 160
  },

  {
    key: 'fullPotCoefficient',
    label: '整锅凑锅系数',
    width: 160
  },

  {
    key: 'halfPotCoefficient',
    label: '半锅凑锅系数',
    width: 160
  },
  {
    key: 'magnificationPotCoefficient',
    label: '放大量凑锅系数',
    width: 160
  },
  {
    key: 'stateName',
    label: '提交状态',
    showSearch: true,
    searchType: 'select',
    searchValue: 'state',
    width: 100,
    options: [
      { label: '未提交', value: '22' },
      { label: '已提交', value: '23' }
    ]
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
      if (checkPermi(['produce:producePlanReceivePlan:detail'])) {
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
      if (checkPermi(['produce:producePlanReceivePlan:edit']) && params.row.state === '22') {
        baseBtns.push(
          h(
            ElButton,
            {
              type: 'primary',
              link: true,
              onClick: () => handleArrive('edit', params.row)
            },
            '编辑'
          )
        )
      }
      if (checkPermi(['produce:producePlanReceivePlan:submit']) && params.row.state === '22') {
        baseBtns.push(
          h(
            ElButton,
            {
              type: 'primary',
              link: true,
              onClick: () => handleSubmit(params.row.id)
            },
            '提交'
          )
        )
      }
      if (checkPermi(['produce:producePlanReceivePlan:cancel']) && params.row.state === '23') {
        baseBtns.push(
          h(
            ElButton,
            {
              type: 'primary',
              link: true,
              onClick: () => handleCancel(params.row.id)
            },
            '撤销'
          )
        )
      }

      if (checkPermi(['produce:producePlanReceivePlan:delete']) && params.row.state === '22') {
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

      return h('div', baseBtns)
    }
  }
])
const total = ref(0)
const message = useMessage() // 消息弹窗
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

// 获取列表
const getList = async () => {
  loading.value = true
  const { transferDate, ...restParams } = queryParams.value as any
  try {
    const res = await getReceivePlanList({
      pageNo: currentPage.value,
      pageSize: pageSize.value,
      ...restParams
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
  const { productionDate, curDate, requisitionDate, ...rest } = formData
  const productionDateStart = productionDate?.[0]
  const productionDateEnd = productionDate?.[1]
  const curDateStart = curDate?.[0]
  const curDateEnd = curDate?.[1]
  const requisitionDateStart = requisitionDate?.[0]
  const requisitionDateEnd = requisitionDate?.[1]
  queryParams.value = {
    ...rest,
    productionDateStart,
    productionDateEnd,
    curDateStart,
    curDateEnd,
    requisitionDateStart,
    requisitionDateEnd
  }
  getList()
}

// 筛选重置
const handleFilterReset = (formData) => {
  currentPage.value = 1
  queryParams.value = formData
  getList()
}
const handleArrive = (type, row) => {
  switch (type) {
    case 'add':
      router.push({ name: 'receivePlanAdd' })
      break
    case 'edit':
      router.push({ name: 'receivePlanEdit', query: { id: row?.id } })
      break
    default:
      router.push({ name: 'receivePlanDetail', query: { id: row?.id } })
      break
  }
}

/** 新建按钮操作 */
const handleAdd = () => {
  handleArrive('add', null)
}

const handleSubmit = async (id) => {
  try {
    // 导出的二次确认
    await message.confirm('确定提交当前原材料领用计划?')
    // 发起导出
    exportLoading.value = true
    await submitReceivePlan(id)
    message.success('提交成功')
    await getList()
  } catch {
  } finally {
    exportLoading.value = false
  }
}
const handleCancel = async (id) => {
  try {
    await message.confirm('确定撤销当前原材料领用计划?')
    await recallReceivePlan(id)
    message.success('撤销成功')
    await getList()
  } catch (error: any) {
    console.error(error.message)
  }
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await exportReceivePlan(queryParams.value)
    download.excel(data, '原材料领用计划列表.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 删除按钮操作 */
const handleDelete = async (id) => {
  try {
    // 删除的二次确认
    await message.delConfirm('确定删除当前原材料领用计划?')
    // 发起删除
    await deleteReceivePlan(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch (error: any) {
    console.error(error.message)
  }
}

onMounted(async () => {
  getList()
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
