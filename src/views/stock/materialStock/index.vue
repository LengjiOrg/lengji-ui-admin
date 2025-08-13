<template>
  <div class="table-config-container">
    <el-tabs v-model:model-value="selectedClassify" @tab-change="getList()">
      <el-tab-pane
        v-for="item in classifyList"
        :key="item.value"
        :label="item.label"
        :name="item.value"
      />
    </el-tabs>
    <ContentWrap>
      <FilterForm
        v-model="columns"
        :items="columns"
        labelWidth="100"
        @submit="handleFilterSubmit"
        @reset="handleFilterReset"
      >
        <template #extraActions>
          <div>
            <el-button
              :loading="exportLoading"
              plain
              type="success"
              v-hasPermi="['sotck:stockCheck:export']"
              @click="handleExport"
            >
              <Icon class="mr-5px" icon="ep:download" /> 导出Excel
            </el-button>
          </div>
        </template>
      </FilterForm>
    </ContentWrap>
    <ContentWrap class="table-config-content">
      <RightToolbar
        class="float-right mb-10px inline-block"
        :columns="columns"
        @update:columns="handleUpdateColumns"
      />
      <el-table
        v-loading="loading"
        :data="tableData"
        border
        fit
        style="width: 100%"
        class="no-wrap-table"
        :span-method="tableSpanMethod"
      >
        <el-table-column
          v-for="column in selectedColumns"
          :key="column.key"
          :prop="column.key"
          :label="column.label"
          :align="column.align"
          :min-width="column.minWidth"
          resizable
          :fixed="column.fixed"
        >
          <template #default="{ row }" v-if="column.render">
            <component :is="() => column.render(h, { row })" />
          </template>
        </el-table-column>
      </el-table>
      <Pagination
        v-model:page="queryParams.pageNo"
        v-model:limit="queryParams.pageSize"
        :total="total"
        @pagination="getList"
      />
    </ContentWrap>
    <TransferForm ref="transferFormRef" @success="getList" />
    <ReturnForm ref="returnFormRef" @success="getList" />
  </div>
</template>
<script setup lang="ts" name="MaterialProperties">
import { ref, h } from 'vue'
import RightToolbar from '@/components/RightToolbar/index.vue'
import FilterForm from '@/components/FilterForm/index.vue'
import { getInventoryList, exportInventoryList } from '@/api/stock/materialStock'
import { useMessage } from '@/hooks/web/useMessage'
import { useI18n } from '@/hooks/web/useI18n'
import download from '@/utils/download'
import { useLoadBaseData } from '@/views/purchaseManage/order/useLoadBaseData'
import TransferForm from './TransferForm/index.vue'
import ReturnForm from './ReturnForm/index.vue'
import { ref as vueRef } from 'vue'
import { getClassificationList } from '@/api/baseInfo/materialProperties'

const { loadAllBaseData } = useLoadBaseData()
const message = useMessage()
const { t } = useI18n()
const loading = ref(false)
const total = ref(0)
const exportLoading = ref(false)
const queryParams = ref({
  pageNo: 1,
  pageSize: 10
})
const tableData = ref<any[]>([])

const classifyList = ref<any[]>([])
const columns = ref<Array<any>>([
  {
    key: 'materialCode',
    label: '物料编码',
    align: 'center',
    minWidth: 150,
    showSearch: true,
    searchType: 'input',
    searchValue: 'materialCode',
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'materialName',
    label: '物料名称',
    align: 'center',
    minWidth: 200,
    showSearch: true,
    searchType: 'input',
    searchValue: 'materialName',
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'materialTotalQuantity',
    label: '合计数量',
    align: 'center',
    minWidth: 120,
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'unitName',
    label: '数量单位',
    align: 'center',
    minWidth: 100,
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'materialTotalPiecesQty',
    label: '合计件数',
    align: 'center',
    minWidth: 120,
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'piecesUnitName',
    label: '件数单位',
    align: 'center',
    minWidth: 100,
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'warehouseNo',
    label: '仓库编码',
    align: 'center',
    minWidth: 120,
    showSearch: true,
    searchType: 'input',
    searchValue: 'warehouseNo',
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'warehouseName',
    label: '仓库名称',
    align: 'center',
    minWidth: 120,
    showSearch: true,
    searchType: 'input',
    searchValue: 'warehouseName',
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'warehouseTotalQuantity',
    label: '仓库合计数量',
    align: 'center',
    minWidth: 140,
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'warehouseTotalPiecesQty',
    label: '仓库合计件数',
    align: 'center',
    minWidth: 140,
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'batchNum',
    label: '物料批次号',
    align: 'center',
    minWidth: 150,
    showSearch: true,
    searchType: 'input',
    searchValue: 'batchNum',
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'batchIndex',
    label: '物料批次序号',
    align: 'center',
    minWidth: 220,
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'purchaseOrderNo',
    label: '采购订单号',
    align: 'center',
    minWidth: 180,
    showSearch: true,
    searchType: 'input',
    searchValue: 'purchaseOrderNo',
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'deliveryNo',
    label: '到货单号',
    align: 'center',
    minWidth: 200,
    showSearch: true,
    searchType: 'input',
    searchValue: 'deliveryNo',
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'supplierName',
    label: '供应商名称',
    align: 'center',
    minWidth: 150,
    showSearch: true,
    searchType: 'input',
    searchValue: 'supplierName',
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'supplierCode',
    label: '供应商编码',
    align: 'center',
    minWidth: 120,
    showSearch: true,
    searchType: 'input',
    searchValue: 'supplierCode',
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'manufacturerName',
    label: '生产商名称',
    align: 'center',
    minWidth: 150,
    showSearch: true,
    searchType: 'input',
    searchValue: 'manufacturerName',
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'manufacturerCode',
    label: '生产商编码',
    align: 'center',
    minWidth: 120,
    showSearch: true,
    searchType: 'input',
    searchValue: 'manufacturerCode',
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'brand',
    label: '品牌',
    align: 'center',
    showSearch: true,
    searchType: 'select',
    searchValue: 'brand',
    width: 100
  },
  {
    key: 'model',
    label: '型号',
    align: 'center',
    showSearch: true,
    searchType: 'select',
    searchValue: 'model',
    width: 100
  },
  {
    key: 'spec',
    label: '规格',
    align: 'center',
    showSearch: true,
    searchType: 'select',
    searchValue: 'spec',
    width: 100
  },
  {
    key: 'origin',
    label: '产地',
    align: 'center',
    showSearch: true,
    searchType: 'select',
    searchValue: 'origin',
    width: 100
  },
  {
    key: 'quantity',
    label: '批次库存数量',
    align: 'center',
    minWidth: 140,
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },

  {
    key: 'piecesQty',
    label: '批次库存件数',
    align: 'center',
    minWidth: 140,
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },

  {
    key: 'stockAge',
    label: '库龄(天)',
    align: 'center',
    minWidth: 100,
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'operation',
    label: '操作',
    minWidth: 150,
    fixed: 'right',
    render: (h, params) => {
      const baseBtns = [
        h(
          ElButton,
          {
            type: 'primary',
            link: true,
            disabled: params.row.quantity <= 0,
            onClick: () => {
              returnFormRef.value.open(params.row)
            }
          },
          '退货'
        ),

        h(
          ElButton,
          {
            type: 'primary',
            link: true,
            disabled: params.row.quantity <= 0,
            onClick: () => transferFormRef.value.open(params.row)
          },
          '调拨'
        )
      ]

      return h('div', baseBtns)
    }
  }
])
const selectedClassify = ref('')
const transferFormRef = vueRef()
const returnFormRef = vueRef()

onMounted(async () => {
  loadAllBaseData().then((res) => {
    formatBrandAndModelSearch(res)
  })
  await getClassList()
  getList()
  selectedColumns.value = columns.value.filter((col) => col.visible !== false)
})

async function getClassList() {
  const res = await getClassificationList({})
  classifyList.value = res.map((item) => ({
    label: item.name,
    value: item.code
  }))
  selectedClassify.value = classifyList.value[0].value
}

// 格式化品牌、规格、产地和型号搜索选项
function formatBrandAndModelSearch(map) {
  columns.value.forEach((item: any) => {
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

function handleFilterSubmit(formdata) {
  queryParams.value = { pageNo: 1, pageSize: 10, ...formdata }
  getList()
}
function handleFilterReset(formdata) {
  queryParams.value = { pageNo: 1, pageSize: 10, ...formdata }
  getList()
}
// 已选中列（默认全选）
const selectedColumns = ref(columns.value)

function handleUpdateColumns(newColumns) {
  selectedColumns.value = newColumns.filter((col) => col.visible)
}
async function handleExport() {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await exportInventoryList(queryParams.value)
    download.excel(data, '库存信息列表.xls')
  } catch (error: any) {
    console.error(error.message)
  } finally {
    exportLoading.value = false
  }
}

// 数据分组与合计
function groupAndSum(data: any[]) {
  // 1. 按物料编码+物料名称分组
  const materialMap = new Map()
  data.forEach((item: any) => {
    const materialKey = `${item.materialCode}__${item.materialName}`
    if (!materialMap.has(materialKey)) materialMap.set(materialKey, [])
    materialMap.get(materialKey).push(item)
  })

  const result: any[] = []
  for (const [_materialKey, materialRows] of materialMap.entries()) {
    // 2. 在每个物料组内，按仓库编码+仓库名称分组
    const warehouseMap = new Map()
    materialRows.forEach((item: any) => {
      const warehouseKey = `${item.warehouseNo}__${item.warehouseName}`
      if (!warehouseMap.has(warehouseKey)) warehouseMap.set(warehouseKey, [])
      warehouseMap.get(warehouseKey).push(item)
    })

    let materialTotalQuantity = 0
    let materialTotalPiecesQty = 0

    let materialRowsCount = 0
    for (const [_warehouseKey, warehouseRows] of warehouseMap.entries()) {
      // 3. 计算仓库合计
      const warehouseTotalQuantity = warehouseRows.reduce(
        (sum: number, row: any) => sum + (Number(row.quantity) || 0),
        0
      )
      const warehouseTotalPiecesQty = warehouseRows.reduce(
        (sum: number, row: any) => sum + (Number(row.piecesQty) || 0),
        0
      )

      materialTotalQuantity += warehouseTotalQuantity
      materialTotalPiecesQty += warehouseTotalPiecesQty

      // 标记仓库分组的首行
      const firstWarehouseRow = warehouseRows[0] as any
      firstWarehouseRow._isWarehouseGroup = true
      firstWarehouseRow.warehouseTotalQuantity = warehouseTotalQuantity
      firstWarehouseRow.warehouseTotalPiecesQty = warehouseTotalPiecesQty
      firstWarehouseRow.warehouseGroupRowspan = warehouseRows.length

      result.push(...warehouseRows)
      materialRowsCount += warehouseRows.length
    }

    // 标记物料分组的首行
    const firstRow = result[result.length - materialRowsCount] as any
    if (firstRow) {
      firstRow._isMaterialGroup = true
      firstRow.materialTotalQuantity = materialTotalQuantity
      firstRow.materialTotalPiecesQty = materialTotalPiecesQty
      firstRow.materialGroupRowspan = materialRowsCount
    }
  }
  return result
}

// el-table行合并
function tableSpanMethod({ row, column }) {
  if (
    [
      'materialName',
      'materialTotalQuantity',
      'materialTotalPiecesQty',
      'materialCode',
      'unitName',
      'piecesUnitName'
    ].includes(column.property)
  ) {
    if (row._isMaterialGroup) {
      return [row.materialGroupRowspan, 1]
    } else {
      return [0, 0]
    }
  }
  if (
    ['warehouseNo', 'warehouseName', 'warehouseTotalQuantity', 'warehouseTotalPiecesQty'].includes(
      column.property
    )
  ) {
    if (row._isWarehouseGroup) {
      return [row.warehouseGroupRowspan, 1]
    } else {
      return [0, 0]
    }
  }
  // 其它字段正常显示
  return [1, 1]
}

async function getList() {
  // #TODO 需要加上分类参数
  /** 查询列表 */
  loading.value = true
  try {
    // 处理多选分类为后端可识别格式
    const params = {
      ...queryParams.value,
      classification: selectedClassify.value
    }
    const data = await getInventoryList(params)
    tableData.value = groupAndSum(data)
  } finally {
    loading.value = false
  }
}
</script>
<style scoped>
.table-config-container {
  padding: 10px;
}
</style>
