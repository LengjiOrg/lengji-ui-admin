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
              :loading="exportLoading"
              type="success"
              plain
              v-hasPermi="['stock:materialTransfer:export']"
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
          :class-name="col.className"
        >
          <template #default="{ row }" v-if="col.render">
            <component :is="() => col.render(h, { row })" />
          </template>
          <template #default="{ row }" v-else-if="col.key === 'stateName'">
            <el-tag :type="TYPE_STATE_MAP[row.state]">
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
  <DetailForm :detailId="detailId" ref="detailFormRef" />
</template>
<script setup name="materialTransfer" lang="ts">
import { ref, h } from 'vue'
import { getTransferList, exportTransferList, deleteTransfer } from '@/api/stock/materialTransfer'
import download from '@/utils/download'
import DetailForm from './DetailForm/index.vue'
import { useLoadBaseData } from '@/views/purchaseManage/order/useLoadBaseData'

import { TYPE_STATE_MAP, STATE_OPTIONS } from './constant'
const { loadAllBaseData } = useLoadBaseData()
const { t } = useI18n() // 国际化

const detailFormRef = ref<any>(null)

const detailId = ref<string | undefined>()
const handleArrive = (type, row) => {
  detailId.value = row.id
  nextTick(() => {
    detailFormRef.value.open(type)
  })
}

// 原始列定义
const columns = ref([
  {
    key: 'transferNo',
    label: '调拨单号',
    showSearch: true,
    searchType: 'input',
    searchValue: 'transferNo',
    width: 180
  },
  {
    key: 'transferDate',
    label: '调拨日期',
    showSearch: true,
    searchType: 'dateRange',
    searchValue: 'transferDate',
    width: 120
  },
  {
    key: 'stateName',
    label: '调拨状态',
    showSearch: true,
    searchType: 'select',
    searchValue: 'state',
    options: STATE_OPTIONS,
    width: 120
  },
  {
    key: 'materialCode',
    label: '物料编码',
    showSearch: true,
    searchType: 'input',
    searchValue: 'materialCode',
    width: 160
  },

  {
    key: 'materialName',
    label: '物料名称',
    showSearch: true,
    searchType: 'input',
    searchValue: 'materialName',
    width: 160
  },
  {
    key: 'batchNum',
    label: '物料批次号',
    showSearch: true,
    searchType: 'input',
    searchValue: 'batchNum',
    width: 220
  },

  {
    key: 'supplierName',
    label: '供应商名称',
    showSearch: true,
    searchType: 'input',
    searchValue: 'supplierName',
    width: 160
  },
  {
    key: 'supplierCode',
    label: '供应商编码',
    showSearch: true,
    searchType: 'input',
    searchValue: 'supplierCode',
    width: 120
  },

  {
    key: 'manufacturerName',
    label: '生产商名称',
    showSearch: true,
    searchType: 'input',
    searchValue: 'manufacturerName',
    width: 160
  },
  {
    key: 'manufacturerCode',
    label: '生产商编码',
    showSearch: true,
    searchType: 'input',
    searchValue: 'manufacturerCode',
    width: 120
  },
  {
    key: 'brand',
    label: '品牌',
    showSearch: true,
    searchType: 'select',
    searchValue: 'brand',
    width: 100
  },
  {
    key: 'model',
    label: '型号',
    showSearch: true,
    searchType: 'select',
    searchValue: 'model',
    width: 100
  },
  {
    key: 'spec',
    label: '规格',
    showSearch: true,
    searchType: 'select',
    searchValue: 'spec',
    width: 100
  },
  {
    key: 'origin',
    label: '产地',
    showSearch: true,
    searchType: 'select',
    searchValue: 'origin',
    width: 100
  },

  {
    key: 'warehouseFromName',
    label: '调拨出库仓库',
    showSearch: true,
    searchType: 'input',
    searchValue: 'warehouseFromName',
    width: 120
  },
  {
    key: 'warehouseFrom',
    label: '调拨出库仓库编号',
    showSearch: true,
    searchType: 'input',
    searchValue: 'warehouseFrom',
    width: 140
  },
  {
    key: 'warehouseToName',
    label: '调拨入库仓库',
    showSearch: true,
    searchType: 'input',
    searchValue: 'warehouseToName',
    width: 120
  },
  {
    key: 'warehouseTo',
    label: '调拨入库仓库编号',
    showSearch: true,
    searchType: 'input',
    searchValue: 'warehouseTo',
    width: 140
  },

  {
    key: 'inventoryQty',
    label: '库存数量',
    width: 100,
    className: 'buleBg'
  },
  {
    key: 'unitName',
    label: '数量单位',
    width: 120,
    className: 'buleBg'
  },
  {
    key: 'inventoryPiecesQty',
    label: '库存件数',
    width: 100,
    className: 'buleBg'
  },
  {
    key: 'piecesUnitName',
    label: '件数单位',
    align: 'center',
    minWidth: 100,
    className: 'buleBg'
  },
  {
    key: 'quantity',
    label: '计划调拨数量',
    width: 120,
    className: 'yellowBg'
  },
  {
    key: 'piecesQty',
    label: '计划调拨件数',
    width: 120,
    className: 'yellowBg'
  },
  {
    key: 'actualQty',
    label: '实际调拨数量',
    width: 120,
    className: 'inStockQuantity'
  },
  {
    key: 'actualPiecesQty',
    label: '实际调拨件数',
    width: 120,
    className: 'inStockQuantity'
  },
  {
    key: 'qtyDiff',
    label: '调拨差异数量',
    width: 120,
    className: 'warning'
  },
  {
    key: 'memo',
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
      const baseBtns = [
        h(
          ElButton,
          {
            type: 'primary',
            link: true,
            onClick: () => handleArrive('detail', params.row)
          },
          '详情'
        )
      ]
      let otherBtns: any[] = []
      // 退货完结状态为已完结，不可删除；
      // 退货完结状态为未完结状态下实退数量为0的可删除；实退数量>0的不可删除；
      if (params.row.stateName !== '已完结') {
        if (Number(params.row.actualQty) === 0) {
          otherBtns = [
            h(
              ElButton,
              {
                type: 'danger',
                link: true,
                onClick: () => handleDelete(params.row.id)
              },
              '删除'
            )
          ]
        }
      }
      return h('div', [...baseBtns, ...otherBtns])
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
    const res = await getTransferList({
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

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await exportTransferList(queryParams.value)
    download.excel(data, '调拨单列表.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 删除按钮操作 */
const handleDelete = async (id) => {
  try {
    // 删除的二次确认
    await message.delConfirm('确定删除当前调拨单?')
    // 发起删除
    await deleteTransfer(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch (error: any) {
    console.error(error.message)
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
  // 获取品牌、规格、产地和型号选项列表
  loadAllBaseData().then((res) => {
    formatBrandAndModelSearch(res)
  })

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
