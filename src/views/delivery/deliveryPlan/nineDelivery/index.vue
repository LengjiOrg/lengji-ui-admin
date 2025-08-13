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
          <div class="flex items-center">
            <el-button
              type="primary"
              plain
              v-hasPermi="['delivery:deliveryPlanNineDelivery:add']"
              @click="handleArrive('add')"
            >
              <Icon icon="ep:plus" class="mr-5px" /> 新增
            </el-button>
            <el-button
              :loading="exportLoading"
              type="success"
              plain
              v-hasPermi="['delivery:deliveryPlanNineDelivery:export']"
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
          :width="col.width"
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
<script setup name="deliceryPlanMorning" lang="ts">
import { ref, h } from 'vue'
import {
  getNineDeliveryResultList,
  exportNineDeliveryResult,
  deleteNineDeliveryResult
} from '@/api/delivery/deliveryPlan/nineDelivery'
import { checkPermi } from '@/utils/permission'
import router from '@/router'
import download from '@/utils/download'

const { t } = useI18n() // 国际化

// 原始列定义
const columns = ref([
  {
    key: 'resultDate',
    label: '早配日期',
    showSearch: true,
    searchType: 'dateRange',
    searchValue: 'resultDate'
  },
  {
    key: 'batchModifyRatio',
    label: '商品批量调整比例'
  },

  {
    key: 'creator',
    label: '创建人'
  },
  {
    key: 'createTime',
    label: '创建时间'
  },
  {
    key: 'updater',
    label: '修改人'
  },

  {
    key: 'updateTime',
    label: '修改时间'
  },

  {
    key: 'operation',
    label: '操作',
    width: 230,
    fixed: 'right',
    render: (h, params) => {
      let baseBtns: any[] = []
      if (checkPermi(['delivery:deliveryPlanNineDelivery:detail'])) {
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
      if (checkPermi(['delivery:deliveryPlanNineDelivery:edit'])) {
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

      if (checkPermi(['delivery:deliveryPlanNineDelivery:delete'])) {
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
    const res = await getNineDeliveryResultList({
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

// 筛选提交
const handleFilterSubmit = (formData) => {
  currentPage.value = 1
  const { resultDate, ...rest } = formData
  const resultDateStart = resultDate?.[0]
  const resultDateEnd = resultDate?.[1]

  queryParams.value = {
    ...rest,
    resultDateStart,
    resultDateEnd
  }
  getList()
}

// 筛选重置
const handleFilterReset = (formData) => {
  currentPage.value = 1
  queryParams.value = formData
  getList()
}

const handleSizeChange = (val) => {
  pageSize.value = val
  getList()
}
const handleCurrentChange = (val) => {
  currentPage.value = val
  getList()
}

const handleArrive = (type, row?) => {
  switch (type) {
    case 'add':
      router.push({ name: 'nineDeliveryAdd' })
      break
    case 'edit':
      router.push({ name: 'nineDeliveryEdit', query: { id: row?.id } })
      break
    default:
      router.push({ name: 'nineDeliveryDetail', query: { id: row?.id } })
      break
  }
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await exportNineDeliveryResult(queryParams.value)
    download.excel(data, '九点配列表.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 删除按钮操作 */
const handleDelete = async (id) => {
  try {
    // 删除的二次确认
    await message.delConfirm('确定删除当前数据?')
    // 发起删除
    await deleteNineDeliveryResult(id)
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
