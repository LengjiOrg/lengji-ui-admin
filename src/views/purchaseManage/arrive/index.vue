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
      <el-tabs v-model="activeName" class="tabs" @tab-change="getList">
        <el-tab-pane v-for="item in tabRef" :key="item.id" :label="item.name+'（'+item.num+'）'" :name="item.id">
        <!-- 表格区域 .slice((currentPage - 1) * pageSize, currentPage * pageSize) -->
        <el-table
          :default-sort="{ prop: 'date', order: 'descending' }"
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
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
        </el-tab-pane>
      </el-tabs>
    </ContentWrap>
    <!-- <div class="receive-notification-container">
      <el-card class="box-card">
        <template #header>
          <div class="card-header">
            <span>待处理收货通知</span>
          </div>
        </template>
        <el-table :data="pendingNotifications" border style="width: 100%">
          <el-table-column prop="taskDescription" label="任务描述" />
          <el-table-column prop="initiator" label="发起人" width="150" />
          <el-table-column prop="initiationTime" label="发起时间" width="200" />
        </el-table>
      </el-card>

      <el-card class="box-card">
        <template #header>
          <div class="card-header">
            <span>已完成收货通知</span>
          </div>
        </template>
        <el-table :data="completedNotifications" border style="width: 100%">
          <el-table-column prop="taskDescription" label="任务描述" />
          <el-table-column prop="executor" label="执行人" width="150" />
          <el-table-column prop="processingTime" label="处理时间" width="200" />
        </el-table>
      </el-card>
    </div> -->
  </div>
  <!-- <template v-if="detailVisible"> -->
  <ArriveForm
    :detailId="detailId"
    :processInstanceId="processInstanceId"
    :deliveryNo="deliveryNo"
    ref="arriveFormRef"
    @success="getList"
  />
  <!-- </template> -->
</template>
<script setup name="purchaseArrive">
import { ref, computed, h, watchEffect } from 'vue'
import {
  queryDelivery,
  deleteDelivery,
  exportDelivery,
  getStoreStatusStatistics
} from '@/api/purchase/arrive'
import {
  getWarehouse, queryDictData
} from '@/api/purchase'
import { sortByField } from '@/utils/common'
import download from '@/utils/download'
import { useLoadBaseData } from '@/views/purchaseManage/order/useLoadBaseData'
import ArriveForm from './ArriveForm/index.vue'

const { loadAllBaseData } = useLoadBaseData()

const arriveFormRef = ref(null)
const detailVisible = ref(false)

const processInstanceId = ref(null)
const detailId = ref(null)
const deliveryNo = ref(null)

const brandList = ref([])
const modelList = ref([])
const originList = ref([])
const specList = ref([])
const warehouseList = ref([])

const formatter = (row, column, cellValue, index) => {
  return cellValue || '-'
}
const tabRef = ref([
  { id: 6, name: '未完结', num: 0 },
  { id: 5, name: '已完结', num: 0 },
  { id: '', name: '全部', num: 0 }
])
const activeName = ref(6)

// 获取统计数据
const getNum = async () => {
  try {
    const res = await getStoreStatusStatistics()
    tabRef.value = [
      { id: 6, name: '未完结', num: res.unclosed },
      { id: 5, name: '已完结', num: res.closed },
      { id: '', name: '全部', num: res.total }
    ]
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}
const loadData = async () => {
  return await loadAllBaseData()
}
// 获取仓库列表
const getOrderList = async () => {
  try {
    const res = await getWarehouse({
      pageNo: 1,
      pageSize: 100,
    })
    warehouseList.value = res.list
  } catch (error) {
    console.error('获取仓库列表失败:', error)
  }
}
const handleArrive = (type, row) => {
  processInstanceId.value = row.processInstanceId
  console.log('processInstanceId', processInstanceId.value, row)
  deliveryNo.value = row.deliveryNo;
  detailId.value = row.id
  // detailVisible.value = true
  arriveFormRef.value.open(type)
}
// 原始列定义
const columns = ref([
  {
    key: 'arrivalDate',
    label: '计划到货日期',
    sortable: true,
    showSearch: true,
    searchType: 'dateRange',
    searchValue: 'arrivalDate',
    width: 160
  },
  {
    key: 'deliveryDate',
    label: '实际到货日期',
    sortable: 'custom',
    showSearch: true,
    searchType: 'dateRange',
    searchValue: 'deliveryDate',
    width: 160
  },
  {
    key: 'deliveryNo',
    label: '到货单号',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'deliveryNo',
    width: 160
  },
  {
    key: 'stateName',
    label: '单据状态',
    sortable: true,
    showSearch: true,
    searchType: 'select',
    searchValue: 'state',
    options: [
      { label: '可入库', value: '7' },
      { label: '待确认', value: '8' }
    ],
    render: (h, params) => {
      return h('div', [
        h(
          ElTag,
          {
            type: params.row.state === '7' ? 'success' : 'primary',
          },
          params.row.stateName || '-'
        ),
      ])
    }
  },
   {
    key: 'storeStatusName',
    label: '入库完结状态',
    sortable: true,
    showSearch: true,
    width: 140,
    searchType: 'select',
    searchValue: 'storeStatus',
    options: [
      { label: '已完结', value: '5' },
      { label: '未完结', value: '6' }
    ],
    render: (h, params) => {
      return h('div', [
        h(
          ElTag,
          {
            type: params.row.storeStatus === '5' ? 'success' : 'primary',
          },
          params.row.storeStatusName || '-'
        ),
      ])
    }
  },
  {
    key: 'purchaseOrderNo',
    label: '采购订单号',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'purchaseOrderNo',
    width: 160
  },
  {
    key: 'supplierName',
    label: '供应商名称',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'supplierName',
    width: 120
  },
  {
    key: 'supplierCode',
    label: '供应商编码',
    sortable: true,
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
    searchValue: 'materialCode'
  },
  {
    key: 'materialName',
    label: '物料名称',
    showSearch: true,
    searchType: 'input',
    searchValue: 'materialName'
  },
   {
    key: 'batchNum',
    label: '物料批次号',
    showSearch: true,
    searchType: 'input',
    searchValue: 'batchNum'
  },
   {
    key: 'freshTypeName',
    label: '鲜/冻品',
    showSearch: true,
    searchType: 'select',
    searchValue: 'freshType'
  },
  {
    key: 'originTypeName',
    label: '类别',
    showSearch: true,
    searchType: 'select',
    searchValue: 'originType'
  },
   {
    key: 'manufacturerName',
    label: '生产商名称',
    showSearch: true,
    searchType: 'input',
    searchValue: 'manufacturerName'
  },
  {
    key: 'manufacturerCode',
    label: '生产商编码',
    showSearch: true,
    searchType: 'input',
    searchValue: 'manufacturerCode'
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
  { key: 'orderQuantity', label: '采购计划数量', className: "inStockQuantity" },
  { key: 'unitName', label: '数量单位' },
  { key: 'orderPiecesQty', label: '采购计划件数', className: "inStockQuantity" },
  { key: 'piecesUnitName', label: '件数单位' },
  { key: 'plannedQty', label: '本次到货数量', width: 120, className: "buleBg" },
  { key: 'plannedPiecesQty', label: '本次到货件数', width: 120, className: "buleBg" },
  { key: 'actualQty', label: '入库数量' },
  { key: 'actualPiecesQty', label: '入库件数' },
  {
    key: 'warehouseName',
    label: '入库仓库',
    showSearch: true,
    searchType: 'select',
    searchValue: 'warehouseNo'
  },
  {
    key: 'memo',
    label: '备注',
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
        ),
      ]
      const removeBtn = (params.row.deleteButtonFlag) && h(
        ElButton,
        {
          type: 'danger',
          link: true,
          onClick: () => handleDelete(params.row)
        },
        '删除' // 待确认状态可以删
      )
      let otherBtns = [];
      if (params.row.recallButtonFlag) {
        otherBtns = [
          h(
            ElButton,
            {
              type: 'warning',
              link: true,
              onClick: () => handleArrive('recall', params.row)
            },
            '撤销'
          ),
        ]
      }
      if (params.row.dealButtonFlag) {
        otherBtns = [
          h(
            ElButton,
            {
              type: 'primary',
              link: true,
              onClick: () => handleArrive('auth', params.row)
            },
            '处理'
          ),
        ]
      }
      return h('div', [...baseBtns, ...otherBtns, removeBtn])
    }
  }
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
    if (col.key === 'warehouseName') {
      return {
        ...col,
        options: warehouseList.value?.map(item => ({ label: item.name, value: item.warehouseNo })) || []
      }
    }
    return col
  })
  columns.value = newColumns 
}
const handleUpdateColumns = (newColumns) => {
  selectedColumns.value = newColumns.filter((col) => col.visible)
}
const getRowKey = (row) => {
  return row.detailsId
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
    // const groupedData = res.list.reduce((acc, item) => {
    //   const { remark } = item
    //   if (!acc[remark]) {
    //     acc[remark] = []
    //   }
    //   acc[remark].push({ ...item, remark, id: item.id })
    //   return acc
    // }, {})
    // allTypeList.value = groupedData // res.list
  } catch (error) {
    console.error('获取列表失败:', error)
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
    await getTypeList()
    columns.value?.forEach((item) => {
      if (item.key === 'freshTypeName') {
        item.options = res.list
      }
    })
  } catch (error) {
    console.error('获取鲜冻品列表失败:', error)
  }
}
// 获取列表
const getList = async () => {
  loading.value = true
  const { arrivalDate, deliveryDate, ...restQueryParams } = queryParams.value;
  try {
    const res = await queryDelivery({
      pageNo: currentPage.value,
      pageSize: pageSize.value,
      ...restQueryParams,
      storeStatus: restQueryParams.storeStatus || activeName.value,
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
/** 排序变化 */
const handleSortChange = (column) => {
  if (!column.order) {
    getList()
    return
  }

  const sortedData = [...tableData.value].sort((a, b) => {
    const aValue = a.deliveryDate || ''
    const bValue = b.deliveryDate || ''
    return column.order === 'ascending'
      ? aValue.localeCompare(bValue)
      : bValue.localeCompare(aValue)
  })

  tableData.value = sortedData
}
// 筛选重置
const handleFilterReset = (formData) => {
  currentPage.value = 1
  queryParams.value = formData
  getList()
}
// 筛选提交
const handleFilterSubmit = (formData) => {
  currentPage.value = 1
  formData.arrivalDateStart = formData.arrivalDate?.[0]
  formData.arrivalDateEnd = formData.arrivalDate?.[1]
  formData.deliveryDateStart = formData.deliveryDate?.[0]
  formData.deliveryDateEnd = formData.deliveryDate?.[1]
  queryParams.value = formData
  getList()
}
const handleDelete = async (row) => {
  operatRow.value = row
  await message.confirm(`确定删除当前到货单？`)
  try {
    // 这里可以执行删除逻辑
    deleteDelivery({
      id: operatRow.value.id
    }).then((res) => {
      ElMessage.success('删除成功')
      getList()
    })
  } catch (error) {
    console.error('删除订单失败:', error)
  }
  // deleteVisible.value = true
}
const handleSizeChange = (val) => {
  console.log(`${val} items per page`)
  pageSize.value = val
  getList()
}
const handleCurrentChange = (val) => {
  console.log(`current page: ${val}`)
  currentPage.value = val
  getList()
}
/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const { arrivalDate, deliveryDate, ...restQueryParams } = queryParams.value;
    const data = await exportDelivery(restQueryParams)
    download.excel(data, '到货单.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}
onMounted(async () => {
  getNum();
  const datas = await loadData();
  brandList.value = datas.brand
  modelList.value = datas.model
  originList.value = datas.origin
  specList.value = datas.spec
  await getOrderList();
  getFrozenList();
  console.log('specList',specList.value);
  
  updateColumns();
  getList()
})
</script>

<style scoped>
.receive-notification-container {
  display: flex;
  justify-content: space-between;
}
.table-config-content {
  position: relative;
}
.config-btn {
  position: absolute;
  top: 16px;
  right: 10px;
  z-index: 999;
  /* float: right;
  margin-bottom: 10px; */
}
.box-card {
  width: 48%;
}

.card-header {
  font-weight: bold;
}
</style>
