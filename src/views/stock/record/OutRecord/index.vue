<template>
  <div>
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
          :default-sort="{ prop: 'date', order: 'descending' }"
          :data="tableData"
          border
          ref="tableRef"
          class="draggable-table"
          style="width: 100%"
          v-loading="loading"
          @selection-change="handleSelectionChange"
        >
          <!-- <el-table-column type="selection" :reserve-selection="true" width="55" /> -->
          <el-table-column
            v-for="col in selectedColumns"
            :key="col.key"
            :prop="col.key"
            :label="col.label"
            :width="col.width || 110"
            :fixed="col.fixed"
            :edit="edit"
            :sortable="col.sortable"
            :formatter="formatter"
            align="center"
          >
            <template #default="{ row }" v-if="col.render">
              <component :is="() => col.render(h, { row })" />
            </template>
          </el-table-column>
        </el-table>
        <Pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :total="total"
          @pagination="getList"
        />
    </ContentWrap>
  </div>
</template>
<script setup name="purchaseArrive">
import { ref, computed, h, watchEffect } from 'vue'
import { useLoadBaseData } from '@/views/purchaseManage/order/useLoadBaseData'
import download from '@/utils/download'
import {
  queryRecord, exportRecord
} from '@/api/stock/record'
import { sortByField } from '@/utils/common'
import {
  queryDictData
} from '@/api/purchase'

const { loadAllBaseData } = useLoadBaseData()
const brandList = ref([])
const modelList = ref([])
const originList = ref([])
const specList = ref([])
const formatter = (row, column, cellValue, index) => {
  return cellValue || '-'
}
// 原始列定义
const columns = ref([
  {
    key: 'businessType',
    label: '操作类别',
    sortable: true,
    showSearch: true,
    searchType: 'select',
    searchValue: 'businessType',
    width: 160,
    render: (h, params) => {
      return h('div', [
        h(
          ElTag,
          {
            type: params.row.state === '7' ? 'success' : 'primary',
          },
          params.row.businessType || '-'
        ),
      ])
    }
  },
  {
    key: 'storageTime',
    label: '出库日期',
    sortable: true,
    showSearch: true,
    searchType: 'dateRange',
    searchValue: 'storageTime',
    width: 160
  },
  {
    key: 'weighTime',
    label: '称重时间',
    sortable: true,
    showSearch: true,
    searchType: 'dateRange',
    searchValue: 'weighTime',
    width: 160
  },
  {
    key: 'sourceNo',
    label: '来源单据号',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'sourceNo',
    width: 120,
  },
   {
    key: 'materialCode',
    label: '物料编码',
    sortable: true,
    showSearch: true,
    width: 140,
    searchType: 'input',
    searchValue: 'materialCode',
  },
  {
    key: 'materialName',
    label: '物料名称',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'materialName',
    width: 160
  },
  {
    key: 'warehouse',
    label: '出库仓库',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'warehouse',
    width: 120
  },
  {
    key: 'warehouseNo',
    label: '仓库编码',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'warehouseNo',
    width: 120
  },
   {
    key: 'quantity',
    label: '出库数量',
  },
  {
    key: 'unitName',
    label: '数量单位',
  },
   {
    key: 'piecesQty',
    label: '出库件数',
  },
   {
    key: 'piecesUnitName',
    label: '件数单位',
  },
  {
    key: 'batchNum',
    label: '物料批次号',
    showSearch: true,
    searchType: 'input',
    searchValue: 'batchNum'
  },
   {
    key: 'supplierName',
    label: '供应商名称',
    showSearch: true,
    searchType: 'input',
    searchValue: 'supplierName'
  },
  {
    key: 'supplierCode',
    label: '供应商编码',
    showSearch: true,
    searchType: 'input',
    searchValue: 'supplierCode'
  },
  {
    key: 'brand',
    label: '品牌',
    showSearch: true,
    searchType: 'select',
    searchValue: 'brand'
  },
  {
    key: 'model',
    label: '型号',
    showSearch: true,
    searchType: 'select',
    searchValue: 'model'
  },
  {
    key: 'spec',
    label: '规格',
    showSearch: true,
    searchType: 'select',
    searchValue: 'spec'
  },
  {
    key: 'origin',
    label: '产地',
    showSearch: true,
    searchType: 'select',
    searchValue: 'origin'
  },
  { 
    key: 'userNo',
    label: '员工编号',
    showSearch: true,
    searchType: 'input',
    searchValue: 'userNo'
  },
  { key: 'scaleCode',
    label: '秤编码',
    showSearch: true,
    searchType: 'input',
    searchValue: 'scaleCode'
  },
  { key: 'creator', label: '创建人' },
  { key: 'createTime', label: '创建时间' },
  { key: 'updater', label: '修改人' },
  { key: 'updateTime', label: '修改时间' },
])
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
const operatRow = ref(null)
const selectedColumns = ref(columns.value)
/** 排序变化 */
const handleSortChange = (column) => {
  if (!column.order) {
    getList()
    return
  }

  const sortedData = [...tableData.value].sort((a, b) => {
    const aValue = a.storageTime || ''
    const bValue = b.storageTime || ''
    return column.order === 'ascending'
      ? aValue.localeCompare(bValue)
      : bValue.localeCompare(aValue)
  })

  tableData.value = sortedData
}
/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const { storageTime, weighTime, ...restQueryParams } = queryParams.value;
    const data = await exportRecord({
      queryType: 2,
      ...restQueryParams
    })
    download.excel(data, '出库记录.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}
// 更新columns
const  updateColumns = () => {
  const newColumns = columns.value.map(col => {
    if (col.key === 'brand') {
      return {
        ...col,
        options: brandList.value || []
      }
    }
    if (col.key === 'model') {
      return {
        ...col,
        options: modelList.value || []
      }
    }
    if (col.key === 'origin') {
      return {
        ...col,
        options: originList.value || []
      }
    }
    if (col.key === 'spec') {
      return {
        ...col,
        options: specList.value || []
      }
    }
    return col
  })
  columns.value = newColumns 
}
const loadData = async () => {
  return await loadAllBaseData()
}
const handleUpdateColumns = (newColumns) => {
  selectedColumns.value = newColumns.filter((col) => col.visible)
}
const getList = async () => {
  loading.value = true
  const { arrivalDate, deliveryDate, ...restQueryParams } = queryParams.value;
  try {
    const res = await queryRecord({
      pageNo: currentPage.value,
      pageSize: pageSize.value,
      queryType: 2,
      ...restQueryParams,
    })
    tableData.value = res.list
    total.value = res.total
    // 预处理合并规则
    // spanMap.value = computeSpanMap(tableData.value)
    loading.value = false
  } catch (error) {
    console.error('获取列表失败:', error)
    loading.value = false
  }
}
const handleFilterReset = (formData) => {
  currentPage.value = 1
  queryParams.value = formData
  getList()
}
// 筛选提交
const handleFilterSubmit = (formData) => {
  currentPage.value = 1
  formData.storageStartTime = formData.storageTime?.[0]
  formData.storageEndTime	 = formData.storageTime?.[1]
  formData.weighStartTime = formData.weighTime?.[0]
  formData.weighEndTime = formData.weighTime?.[1]
  queryParams.value = formData
  getList()
}
// 获取业务类别
const getTypeList = async () => {
  try {
    const res = await queryDictData({
      dictType: 'outbound_business_type',
      pageNo: 1,
      pageSize: 100
    })
    // res.list.map((item, index) => {
    //   item.name = item.value
    //   item.value = item.label
    //   item.label = item.name
    // })
    res.list = sortByField(res.list, 'sort')
    columns.value?.forEach((item) => {
      if (item.key === 'businessType') {
        item.options = res.list
      }
    })
  } catch (error) {
    console.error('获取失败:', error)
  }
}
onMounted(async () => {
  getList()
  const datas = await loadData();
  getTypeList()
  brandList.value = datas.brand
  modelList.value = datas.model
  originList.value = datas.origin
  specList.value = datas.spec
  updateColumns();
})
</script>
<style scoped>
.config-btn {
  float: right;
  margin-bottom: 10px;
}
</style>