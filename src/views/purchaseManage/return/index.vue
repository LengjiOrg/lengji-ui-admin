<template>
  <div class="table-config-container">
    <ContentWrap>
      <FilterForm
        v-model="columns"
        :items="columns"
        :labelWidth="100"
        @submit="handleFilterSubmit"
        @reset="handleFilterReset"
      >
        <template #extraActions>
          <div>
            <el-button
              :loading="exportLoading"
              type="success"
              plain
              v-hasPermi="['purchase:order:export']"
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
        :span-method="spanMethod"
        @sort-change="handleSortChange"
        @selection-change="handleSelectionChange"
      >
        <el-table-column
          v-for="col in selectedColumns"
          :key="col.key"
          :prop="col.key"
          :label="col.label"
          :width="col.width || 110"
          :fixed="col.fixed"
          :edit="edit"
          :sortable="col.sortable"
          :formatter="col.formatter"
        >
          <template #default="{ row }" v-if="col.render">
            <component :is="() => col.render(h, { row })" />
          </template>
          <template #default="{ row }" v-else-if="col.key === 'stateName'">
            <el-tag :type="row.stateName === '已完结' ? 'success' : 'warning'">
              {{ row.stateName || '-' }}
            </el-tag>
          </template>
          <template #default="{ row }" v-else-if="col.key === 'storeStatusName'">
            <el-tag :type="row.storeStatusName === '已完结' ? 'success' : 'warning'">
              {{ row.storeStatusName || '-' }}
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
  <ReturnForm :detailId="detailId" ref="returnFormRef" />
</template>
<script setup name="purchaseOrder">
import { ref, computed, h } from 'vue'
import { getReturnPage, deleteReturn, exportReturn } from '@/api/purchase/return'
import download from '@/utils/download'
import ReturnForm from './ReturnForm/index.vue'
import { useLoadBaseData } from '@/views/purchaseManage/order/useLoadBaseData'
import { sortByField } from '@/utils/common'
import { queryDictData } from '@/api/purchase'
const { loadAllBaseData } = useLoadBaseData()
const { t } = useI18n() // 国际化

const returnFormRef = ref(null)
const detailVisible = ref(false)

const detailId = ref(null)
const handleArrive = (type, row) => {
  detailId.value = row.id
  returnFormRef.value.open(type)
}
// 原始列定义
const columns = ref([
  {
    key: 'returnDate',
    label: '退货日期',
    sortable: 'custom',
    showSearch: true,
    searchType: 'dateRange',
    searchValue: 'returnDate',
    width: 120
  },
  {
    key: 'returnNo',
    label: '退货单号',
    sortable: 'custom',
    showSearch: true,
    searchType: 'input',
    searchValue: 'returnNo',
    width: 200
  },
  {
    key: 'stateName',
    label: '退货完结状态',
    showSearch: true,
    searchType: 'select',
    searchValue: 'state',
    width: 120
  },
  {
    key: 'orderNo',
    label: '采购订单号',
    sortable: 'custom',
    showSearch: true,
    searchType: 'input',
    searchValue: 'orderNo',
    width: 160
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
    key: 'manufacturerName',
    label: '生产商名称',
    sortable: 'custom',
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
    key: 'freshTypeName',
    label: '鲜/冻品',
    showSearch: true,
    searchType: 'select',
    searchValue: 'freshType',
    width: 120
  },
  {
    key: 'originTypeName',
    label: '类别',
    showSearch: true,
    searchType: 'select',
    searchValue: 'originType',
    width: 100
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
    key: 'deliveryDate',
    label: '到货日期',
    sortable: 'custom',
    showSearch: true,
    searchType: 'dateRange',
    searchValue: 'deliveryDate',
    width: 120
  },

  {
    key: 'warehouseName',
    label: '入库仓库',
    showSearch: true,
    searchType: 'input',
    searchValue: 'warehouseName',
    width: 120
  },
  {
    key: 'warehouseNo',
    label: '仓库编码',
    showSearch: true,
    searchType: 'input',
    searchValue: 'warehouseNo',
    width: 120
  },
  {
    key: 'storeStatusName',
    label: '入库完结状态',
    showSearch: true,
    searchType: 'select',
    searchValue: 'storeStatus',
    width: 120
  },
  {
    key: 'orderQuantity',
    label: '采购计划数量',
    width: 120
  },
  {
    key: 'unitName',
    label: '数量单位',
    width: 120
  },
  {
    key: 'orderPiecesQty',
    label: '采购计划件数',
    width: 120,
    formatter: (row, column, cellValue) => {
      return cellValue ? Math.floor(Number(cellValue)) : '-'
    }
  },
  {
    key: 'piecesUnitName',
    label: '件数单位',
    width: 120
  },
  {
    key: 'deliveryQty',
    label: '入库数量',
    width: 100
  },
  {
    key: 'deliveryPiecesQty',
    label: '入库件数',
    width: 100,
    formatter: (row, column, cellValue) => {
      return cellValue ? Math.floor(Number(cellValue)) : '-'
    }
  },
  {
    key: 'inventoryQty',
    label: '库存数量',
    width: 100
  },
  {
    key: 'inventoryPiecesQty',
    label: '库存件数',
    width: 100,
    formatter: (row, column, cellValue) => {
      return cellValue ? Math.floor(Number(cellValue)) : '-'
    }
  },
  {
    key: 'quantity',
    label: '计划退货量',
    width: 120
  },
  {
    key: 'piecesQty',
    label: '计划退货件数',
    width: 120,
    formatter: (row, column, cellValue) => {
      return cellValue ? Math.floor(Number(cellValue)) : '-'
    }
  },
  {
    key: 'actualQty',
    label: '实退数量',
    width: 100
  },
  {
    key: 'actualPiecesQty',
    label: '实退件数',
    width: 100,
    formatter: (row, column, cellValue) => {
      return cellValue ? Math.floor(Number(cellValue)) : '-'
    }
  },
  {
    key: 'memo',
    label: '备注',
    width: 140
  },
  {
    key: 'updater',
    label: '修改人',
    width: 100
  },
  {
    key: 'creator',
    label: '创建人',
    width: 100
  },
  {
    key: 'updateTime',
    label: '修改时间',
    width: 200
  },
  {
    key: 'createTime',
    label: '创建时间',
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
      let otherBtns = []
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

// 自动为所有没有formatter的列加上通用formatter，空值显示'-'
columns.value.forEach((col) => {
  if (!col.formatter) {
    col.formatter = (_row, _column, cellValue) =>
      cellValue == null || cellValue === '' ? '-' : cellValue
  }
})
const total = ref(0)
const selectedRows = ref([]) // 选中的行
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
  const { deliveryDate, returnDate, ...restParams } = queryParams.value
  try {
    const res = await getReturnPage({
      pageNo: currentPage.value,
      pageSize: pageSize.value,
      ...restParams
    })
    tableData.value = res.list
    total.value = res.total
    loading.value = false
  } catch (error) {
    ElMessage.error(error.message)
    loading.value = false
  }
}

// 获取鲜冻品对应的类别列表
const getTypeList = async () => {
  try {
    const res = await queryDictData({
      dictType: 'purchase_origin_type',
      pageNo: 1,
      pageSize: 100
    })
    res.list = sortByField(res.list, 'sort')
    columns.value?.forEach((item) => {
      if (item.key === 'originTypeName') {
        item.options = res.list
      }
    })
  } catch (error) {
    ElMessage.error(error.message)
  }
}
// 获取鲜冻品
const getFrozenList = async () => {
  try {
    const res = await queryDictData({
      dictType: 'purchase_fresh_type',
      pageNo: 1,
      pageSize: 100
    })
    res.list = sortByField(res.list, 'sort')

    columns.value?.forEach((item) => {
      if (item.key === 'freshTypeName') {
        item.options = res.list
      }
    })
  } catch (error) {
    ElMessage.error(error.message)
  }
}

// 获取完结状态
const getStateList = async () => {
  try {
    const res = await queryDictData({
      dictType: 'delivery_store_status',
      pageNo: 1,
      pageSize: 100
    })
    res.list = sortByField(res.list, 'sort')

    columns.value?.forEach((item) => {
      if (item.key === 'stateName' || item.key === 'storeStatusName') {
        item.options = res.list
      }
    })
  } catch (error) {
    ElMessage.error(error.message)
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

  formData.returnDateStart = formData.returnDate?.[0]
  formData.returnDateEnd = formData.returnDate?.[1]
  formData.deliveryDateStart = formData.deliveryDate?.[0]
  formData.deliveryDateEnd = formData.deliveryDate?.[1]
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
    const data = await exportReturn(queryParams.value)
    download.excel(data, '退货单列表.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 删除按钮操作 */
const handleDelete = async (id) => {
  try {
    // 删除的二次确认
    await message.delConfirm('确定删除当前退货单?')
    // 发起删除
    await deleteReturn(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch (error) {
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
        ? new Date(aValue) - new Date(bValue)
        : new Date(bValue) - new Date(aValue)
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
  // 获取鲜冻品、类别、完结状态的选项列表
  getFrozenList()
  getTypeList()
  getStateList()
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
</style>
