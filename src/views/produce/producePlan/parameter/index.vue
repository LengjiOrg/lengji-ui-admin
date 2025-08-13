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
              v-hasPermi="['produce:producePlanParameter:add']"
            >
              <Icon icon="ep:plus" class="mr-5px" /> 新建
            </el-button>
            <el-button
              :loading="exportLoading"
              type="success"
              plain
              v-hasPermi="['produce:producePlanParameter:export']"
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
  <DetailForm :detailId="detailId" ref="detailFormRef" @refresh-list="getList" />
</template>
<script setup name="producePlanParameter" lang="ts">
import { ref, h, nextTick } from 'vue'
import { getConfigList, exportConfig, deleteConfig } from '@/api/produce/parameter'
import { checkPermi } from '@/utils/permission'

import download from '@/utils/download'
import DetailForm from './DetailForm/index.vue'

const { t } = useI18n() // 国际化

const detailFormRef = ref<any>(null)

const detailId = ref<string | undefined>(undefined)

const handleArrive = (type, row) => {
  detailId.value = row.id
  nextTick(() => {
    detailFormRef.value?.open(type)
  })
}

// 原始列定义
const columns = ref([
  {
    key: 'materialCode',
    label: '商品编码',
    showSearch: true,
    searchType: 'input',
    searchValue: 'materialCode',
    width: 180
  },

  {
    key: 'materialName',
    label: '商品名称',
    showSearch: true,
    searchType: 'input',
    searchValue: 'materialName',
    width: 180
  },
  {
    key: 'productionPotStandard',
    label: '产锅标准',
    width: 220
  },

  {
    key: 'rowMaterialPotStandard',
    label: '原材料投入单锅标准(kg)',
    width: 180
  },
  {
    key: 'semiProductionPotStandard',
    label: '半成品投入单锅标准(kg)',
    width: 180
  },
  {
    key: 'finalProductionPotStandard',
    label: '成品产出单锅标准(kg)',
    width: 180
  },
  {
    key: 'reservedPot',
    label: '预留锅数',
    width: 160
  },
  {
    key: 'magnificationRatio',
    label: '放大比例',
    width: 160
  },

  {
    key: 'operation',
    label: '操作',
    width: 230,
    fixed: 'right',
    render: (h, params) => {
      let baseBtns: any[] = []

      if (checkPermi(['produce:producePlanParameter:edit'])) {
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

      if (checkPermi(['produce:producePlanParameter:delete'])) {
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
    const res = await getConfigList({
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

  formData.transferDateStart = formData.transferDate?.[0]
  formData.transferDateEnd = formData.transferDate?.[1]
  queryParams.value = formData
  getList()
}

// 筛选重置
const handleFilterReset = (formData) => {
  currentPage.value = 1
  queryParams.value = formData
  getList()
}

/** 新建按钮操作 */
const handleAdd = () => {
  detailId.value = undefined
  nextTick(() => {
    detailFormRef.value?.open('add')
  })
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await exportConfig(queryParams.value)
    download.excel(data, '生产计划单锅参数列表.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 删除按钮操作 */
const handleDelete = async (id) => {
  try {
    // 删除的二次确认
    await message.delConfirm('确定删除当前生产计划单锅参数?')
    // 发起删除
    await deleteConfig(id)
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
