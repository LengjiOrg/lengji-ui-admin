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
            <el-button type="primary" plain @click="addOrder" v-hasPermi="['purchase:order:add']">
              <Icon icon="ep:plus" class="mr-5px" /> 新增订单
            </el-button>
            <!-- <el-button type="warning" plain :icon="User">审核</el-button> -->
            <!-- <el-button link :icon="Plus">到货</el-button>
            <el-button link :icon="Plus">退货</el-button> -->
              <el-button plain type="info" :icon="Goods" @click="handleArrival">到货</el-button>
              <el-button plain type="warning" :icon="Upload" @click="handleReturn">退货</el-button>
              <el-button type="danger" @click="handleEnd" v-hasPermi="['purchase:order:end']" plain>
                <img src="@/assets/imgs/purchase/endOrder.png" style="width: 16px; height: 16px; margin-right: 5px;" />
                订单完结</el-button>
              <el-button :loading="exportLoading" type="success" plain v-hasPermi="['purchase:order:export']" @click="handleExport">
                <Icon icon="ep:download" class="mr-5px" /> 导出Excel
              </el-button>
            </div>
        </template>
      </FilterForm>
    </ContentWrap>
    <ContentWrap class="table-config-content">
      <RightToolbar storage-key="purchaseOrderColumnSetting" class="config-btn" :columns="columns" @update:columns="handleUpdateColumns" />
      <el-tabs v-model="activeName" @tab-click="handleTabClick" class="tabs" @tab-change="handleClick">
        <el-tab-pane v-for="item in tabRef" :key="item.id" :label="item.name+'（'+item.num+'）'" :name="item.id">
          <!-- <div class="table-config">
            <div></div>
            <RightToolbar :columns="columns" @update:columns="handleUpdateColumns" />
          </div> -->

          <!-- 表格区域 .slice((currentPage - 1) * pageSize, currentPage * pageSize) -->
          <el-table
            :default-sort="{ prop: 'date', order: 'descending' }"
            :data="tableData"
            border
            :ref="(el) => setTableRef(el, item.id)"
            class="draggable-table"
            style="width: 100%"
            :row-key="getRowKey"
            v-loading="loading"
            :span-method="spanMethod"
            @sort-change="handleSortChange"
            @selection-change="handleSelectionChange"
          >
            <el-table-column type="selection" :reserve-selection="true" width="55" />
            <el-table-column
              v-for="col in selectedColumns"
              :key="col.key"
              :prop="col.key"
              :label="col.label"
              :width="col.width || 110"
              :fixed="col.fixed"
              :edit="edit"
              :align="'center'"
              :sortable="col.sortable"
              :formatter="formatter"
              :class-name="col.className"
              :label-class-name="col.labelClassName"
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
            @pagination="getOrderList"
          />
        </el-tab-pane>
      </el-tabs>
    </ContentWrap>
    <AddOrder
      :supplier="supplier"
      :settlementType="settlementType"
      :id="detailId"
      @refresh-list="refresh"
      :orderType="orderType"
      ref="addOrderRef"
      @update:visble="handleAddOrderVisible"
    />
    <template v-if="detailVisible">
      <Dialog v-model="detailVisible" :title="`${detailType == 'auth' ? '审核采购订单' : '采购订单详情'}`" width="80%">
        <OrderDetail
          :supplier="supplier"
          :orderType="orderType"
          :settlementType="settlementType"
          :orderId="detailId"
          :key="detailId"
          :detailType="detailType"
          :processInstanceId="processInstanceId"
          @refresh-list="closeDetail"
        />
      </Dialog>
    </template>
    <ArriveOrder @select-warehouse="handleSelectWarehouse" ref="selectWarehouseRef" />
    <ReturnOrder ref="returnOrderRef" />
    <!-- <InvoiceAdd ref="invoiceAddRef" /> -->
    <!-- <EditTable
      :table-data="tableData"
      :columns="selectedColumns"
      @update:cell="handleUpdateCell"
    /> -->
    <!-- <el-dialog
      v-model="deleteVisible"
      title="提示"
      width="30%"
      :before-close="handleClose"
    >
      <span>确定删除当前订单？</span>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="deleteVisible = false">取消</el-button>
          <el-button type="primary" @click="deleteRows">
            确认
          </el-button>
        </span>
      </template>
    </el-dialog> -->
  </div>
</template>

<script setup name="purchaseOrder">
import { ref, computed, h } from 'vue'
import download from '@/utils/download'
import draggable from 'vuedraggable'
import RightToolbar from '@/components/RightToolbar/index.vue'
import FilterForm from '@/components/FilterForm/index.vue'
import { Plus, User, Goods, Upload } from '@element-plus/icons-vue'
import { sortByField } from '@/utils/common'
import {
  queryOrder,
  OrderDelete,
  queryDictData,
  querySupplierNew,
  endOrder,
  exportExc,
  queryBrand,
  queryModel,
  querySpec,
  queryOrigin,
  arrived,
  submit,
  getApproveStatistics
} from '@/api/purchase'
import AddOrder from './AddOrder/index.vue'
import OrderDetail from './Detail/index.vue'
import ReturnOrder from './ReturnOrder/index.vue'
import ArriveOrder from './ArriveOrder/index.vue'
// import InvoiceAdd from './InvoiceAdd/index.vue'
import moment from 'moment'

// import EditTable from '@/components/EditTable/index.vue'
const message = useMessage() // 消息弹窗
const currentPage = ref(1)
const pageSize = ref(10)
const addOrderVisible = ref(false)
const detailVisible = ref(false)
const detailType = ref('detail')
const total = ref(0)
const detailId = ref(null)
const processInstanceId = ref(null)
// const deleteVisible = ref(false)
const operatRow = ref(null)
const queryParams = ref({})
const orderType = ref([])
const supplier = ref([])
const settlementType = ref([])
const loading = ref(false) // 表格加载状态

const customSort = (a, b, sortType) => {
  const valA = a[sortType]
  const valB = b[sortType]

  // 处理数字
  if (!isNaN(valA) && !isNaN(valB)) {
    return Number(valA) - Number(valB)
  }

  // 处理字符串（按字母顺序）
  if (typeof valA === 'string' && typeof valB === 'string') {
    return valA.localeCompare(valB)
  }

  // 默认返回 0
  return 0
}
const refresh = () => { 
  getOrderList();
  getNum();
}
const handleSortChange = async ({ column, prop, order }) => {
  if (order === 'ascending') {
    tableData.value.sort((a, b) => customSort(a, b, prop))
  } else if (order === 'descending') {
    tableData.value.sort((a, b) => customSort(b, a, prop))
  } else {
    await getOrderList() // 恢复原始数据
  }
  spanMap.value = computeSpanMap(tableData.value)
}

const closeDetail = () => {
  detailVisible.value = false
  detailType.value = ''
  processInstanceId.value = null
  getOrderList()
  getNum();
}
const stateMap = {
  1: 'info',
  2: 'danger',
  3: 'primary',
  4: 'warning',
  5: 'success'
}
const statusMap = {
  '-1': 'info',
  1: 'red',
  2: 'success',
  3: 'warning',
  4: 'primary',
  5: 'danger'
}
// 原始列定义
const columns = ref([
  // { type: 'selection', width: 50 },
  // { key: 'id', label: '序号', width: 80, fixed: false },
  {
    key: 'orderNo',
    label: '采购订单号',
    sortable: 'custom',
    showSearch: true,
    searchType: 'input',
    searchValue: 'orderNo',
    width: 160
    // searchFill: '1'
  },
  {
    key: 'orderDate',
    label: '采购日期',
    showSearch: true,
    sortable: 'custom',
    searchType: 'dateRange',
    searchValue: 'orderDate',
    width: 130
  },
  {
    key: 'orderTypeName',
    label: '订单类型',
    sortable: 'custom',
    showSearch: true,
    searchType: 'select',
    searchValue: 'orderType',
    width: 110,
    options: []
  },
  {
    key: 'settlementTypeName',
    label: '订单结算方式',
    showSearch: true,
    searchType: 'select',
    searchValue: 'settlementType',
    sortable: 'custom',
    width: 140
  },
  {
    key: 'stateName',
    label: '订单状态',
    sortable: 'custom',
    showSearch: true,
    searchType: 'select',
    searchValue: 'state',
    options: [
      { label: '请购中', value: '1' },
      { label: '请购驳回', value: '2' },
      { label: '待到货', value: '3' },
      { label: '入库中', value: '4' },
      { label: '已完结', value: '5' }
    ],
    render: (h, params) => {
      return h('div', [
        h(
          ElTag,
          {
            type: stateMap[params.row.state]
          },
          params.row.stateName || '-'
        )
      ])
    }
  },
  {
    key: 'auditStatusName',
    label: '审核状态',
    sortable: 'custom',
    showSearch: true,
    searchType: 'select',
    searchValue: 'auditStatus',
    options: [
      { label: '未开始', value: '-1' },
      { label: '审批中', value: '1' },
      { label: '审批通过', value: '2' },
      { label: '审批不通过', value: '3' },
      // { label: '已取消', value: '4' },
      // { label: '已退回', value: '5' }
    ],
    render: (h, params) => {
      return h('div', [
        h(
          ElTag,
          {
            type: statusMap[params.row.auditStatus]
          },
          params.row.auditStatusName || '-'
        )
      ])
    }
  },
  {
    key: 'supplierName',
    label: '供应商名称',
    sortable: 'custom',
    showSearch: true,
    searchType: 'input',
    searchValue: 'supplierName',
    width: 120
  },
  {
    key: 'supplierCode',
    label: '供应商编码',
    sortable: 'custom',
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
  { key: 'brand', label: '品牌', showSearch: true, searchType: 'select', searchValue: 'brand' },
  { key: 'model', label: '型号', showSearch: true, searchType: 'select', searchValue: 'model' },
  { key: 'spec', label: '规格', showSearch: true, searchType: 'select', searchValue: 'spec' },
  { key: 'origin', label: '产地', showSearch: true, searchType: 'select', searchValue: 'origin' },
  { key: 'quantity', label: '计划数量' },
  { key: 'unitName', label: '数量单位' },
  { key: 'piecesQty', label: '计划件数' },
  { key: 'piecesUnitName', label: '件数单位' },
  {
    key: 'arrivalDate',
    label: '计划到货日期',
    width: 140
    // showSearch: true,
    // searchType: 'date',
    // searchValue: 'arrivalDate'
  },
  { key: 'description', label: '备注' },
  { key: 'lastDeliveryDate', label: '上次到货时间', width: 120 },
  { key: 'storeQty', label: '入库数量', className: 'inStockQuantity' },
  { key: 'storePiecesQty', label: '入库件数', className: 'inStockQuantity' },
  { key: 'storeQtyDiff', label: '入库数量差异', width: 120, className: 'buleBg' },
  { key: 'storePiecesQtyDiff', label: '入库件数差异', width: 120, className: 'buleBg' },
  { key: 'returnQty', label: '退货数量', className: 'yellowBg' },
  { key: 'returnPiecesQty', label: '退货件数', className: 'yellowBg' },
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
            // size: 'small',
            link: true,
            onClick: () => handleDetail(params.row)
          },
          '详情'
        ),
        (String(params.row.auditStatus) === '-1' || String(params.row.auditStatus) === '3') && h(
          ElButton,
          {
            type: 'primary',
            // size: 'small',
            link: true,
            onClick: () => handleEdit(params.row)
          },
          '编辑'
        )
      ]
      const removeBtn =
        (String(params.row.auditStatus) === '-1' || String(params.row.auditStatus) === '3') &&
        h(
          ElButton,
          {
            // size: 'small',
            type: 'danger',
            link: true,
            onClick: () => handleDelete(params.row)
          },
          '删除'
        )
      let otherBtns = []
      // 根据不同审批状态填充不同的操作按钮
      switch (String(params.row.auditStatus)) {
        case '-1': // 未开始
          if (params.row.submitButtonFlag) {
            otherBtns = [
              h(
                ElButton,
                {
                  type: 'primary',
                  // size: 'small',
                  link: true,
                  onClick: () => handleApprove(params.row)
                },
                '提交审核'
              )
            ]
          }
          break
        case '1': // 审批中
          if (params.row.auditButtonFlag) {
            // 有权限才展示“审批”按钮
            otherBtns = [
              h(
                ElButton,
                {
                  type: 'primary',
                  // size: 'small',
                  link: true,
                  onClick: () => handleAuth(params.row)
                },
                '审核'
              )
            ]
          }
          break
        case '2': // 审批通过
          otherBtns = []
          break
        case '3': // 审批不通过
          otherBtns = []
          break
        default:
          break
      }
      return h('div', [...baseBtns, ...otherBtns, removeBtn])
    }
  }
])
const selectedRows = ref([]) // 选中的行
// 表格数据
const tableData = ref([])
const exportLoading = ref(false) // 导出的加载中
console.log('columns000', columns)

const getRowKey = (row) => {
  return row.detailsId
}
// 完结选中行的订单
const handleEnd = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择订单')
    return
  }
  // 判定选择的订单中是否有审批未通过的，如果是则不能完结
  if (selectedRows.value.some((item) => item.auditStatus != '2')) {
    ElMessage.warning('只可对审核通过的采购订单进行完结!')
    return
  }
  await message.confirm(`确定完结当前订单？完结后，该订单不可再发起到货通知`, '')

  try {
    await endOrder({
      idList: selectedRows.value.map((item) => item.id)
    })
    ElMessage.success('订单完结成功')
    getOrderList()
  } catch (error) {
    console.error('订单完结失败:', error)
  }
}
const addOrderRef = ref(null);
const selectWarehouseRef = ref(null);
// const invoiceAddRef = ref(null);
// const handleInvoice = async (row) => {
//   invoiceAddRef.value.open();
// }
// 到货接口调用
const handleArrivalData = async (warehouseNo) => {
  try {
    // 这里可以执行删除逻辑
    arrived({
      id: selectedRows.value?.[0].detailsId,
      warehouseNo
    }).then((res) => {
      ElMessage.success('到货成功')
      getOrderList()
    })
  } catch (error) {
    console.error('到货失败:', error)
  }
}
// 到货
const handleArrival = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择物料')
    return
  }
  if (selectedRows.value.length > 1) {
    ElMessage.warning('不能同时操作多条数据')
    return
  }
  // 新增：审批通过的才能到货
  if (selectedRows.value?.[0].state != 3 && selectedRows.value?.[0].state != 4) {
    ElMessage.warning('待到货和入库中的采购订单才可以到货处理')
    return
  }
  // if (selectedRows.value?.[0].orderType === '1') {
  if (selectedRows.value?.[0].batchEnable === '1') {
    await message.confirm(`确认是否发起到货通知，通知仓库进行处理？`)
    handleArrivalData()
  } else {
    // 打开到货对话框
    selectWarehouseRef.value.openDialog()
  }
}
const handleSelectWarehouse = (row) => {
  console.log('仓库', row)
  handleArrivalData(row)
}
// 退货
const returnOrderRef = ref(null)
const handleReturn = async (row) => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择物料')
    return
  }
  if (selectedRows.value.length > 1) {
    ElMessage.warning('不能同时操作多条数据')
    return
  }

  returnOrderRef.value.openDialog(selectedRows.value.map((item) => item.detailsId))
}
const handleApprove = async (row) => {
  await message.confirm(`确定提交审核？`)
  try {
    await submit({
      id: row.id
    })
    getOrderList()
  } catch (error) {
    console.error('提交审核失败:', error)
  }
}
// 进入审核弹窗
const handleAuth = async (row) => {
  detailId.value = row.id
  detailVisible.value = true
  detailType.value = 'auth'
  processInstanceId.value = row.processInstanceId
}
const tabRef = ref([
  { id: 1, name: '待审核', num: 0 },
  { id: 2, name: '已审核', num: 0 },
  { id: 3, name: '全部', num: 0 }
])
const activeName = ref(1)

// 获取统计数据
const getNum = async () => {
  try {
    const res = await getApproveStatistics()
    tabRef.value = [
      { id: 1, name: '待审核', num: res.pending },
      { id: 2, name: '已审核', num: res.reviewed },
      { id: 3, name: '全部', num: res.total }
    ]
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}
const codeList = ref([])
const barndList = ref([])
// 获取品牌列表
const getBrandList = async () => {
  try {
    const res = await queryBrand({
      pageNo: 1,
      pageSize: 100
    })
    const supplierList = res.list.map((item) => {
      return {
        label: item.brand,
        value: item.brand
      }
    })
    columns.value?.forEach((item) => {
      if (item.key === 'brand') {
        item.options = supplierList
      }
    })

    barndList.value = supplierList
  } catch (error) {
    console.error('获取物料列表失败:', error)
  }
}
// 获取型号列表
const getModelList = async () => {
  try {
    const res = await queryModel({
      pageNo: 1,
      pageSize: 100
    })
    const supplierList = res.list.map((item) => {
      return {
        label: item.model,
        value: item.model
      }
    })
    columns.value?.forEach((item) => {
      if (item.key === 'model') {
        item.options = supplierList
      }
    })
    barndList.value = supplierList
  } catch (error) {
    console.error('获取型号列表失败:', error)
  }
}
// 获取规格列表
const getSpecList = async () => {
  try {
    const res = await querySpec({
      pageNo: 1,
      pageSize: 100
    })
    const supplierList = res.list.map((item) => {
      return {
        label: item.spec,
        value: item.spec
      }
    })
    columns.value?.forEach((item) => {
      if (item.key === 'spec') {
        item.options = supplierList
      }
    })
    barndList.value = supplierList
  } catch (error) {
    console.error('获取型号列表失败:', error)
  }
}
// 获取产地列表
const getOriginList = async () => {
  try {
    const res = await queryOrigin({
      pageNo: 1,
      pageSize: 100
    })
    const supplierList = res.list.map((item) => {
      return {
        label: item.origin,
        value: item.origin
      }
    })
    columns.value?.forEach((item) => {
      if (item.key === 'origin') {
        item.options = supplierList
      }
    })
    barndList.value = supplierList
  } catch (error) {
    console.error('获取产地列表失败:', error)
  }
}
const filterFormRef = ref()

const allTypeList = ref({})
const handleSelectChange = async (value, option) => {
  const typeList = allTypeList.value[value]
  filterFormRef.value?.updateFieldOptions('originTypeName', typeList)
  // columns.value?.forEach((item) => {
  //   if (item.key === 'originTypeName') {
  //     item.options = typeList
  //   }
  // })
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
    const groupedData = res.list.reduce((acc, item) => {
      const { remark } = item
      if (!acc[remark]) {
        acc[remark] = []
      }
      acc[remark].push({ ...item, remark, id: item.id })
      return acc
    }, {})
    allTypeList.value = groupedData // res.list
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
    // 遍历列表调用获取类型列表
    // res.list.forEach(async (item) => {
    await getTypeList()
    // })
    columns.value?.forEach((item) => {
      if (item.key === 'freshTypeName') {
        item.options = res.list
      }
      // 请求对应的类别接口
    })
  } catch (error) {
    console.error('获取鲜冻品列表失败:', error)
  }
}
// 获取订单类型
const getOrderType = async () => {
  try {
    const res = await queryDictData({
      pageNo: 1,
      pageSize: 100,
      dictType: 'purchase_order_type'
    })
    res.list = sortByField(res.list, 'sort')
    columns.value.forEach((item) => {
      if (item.key === 'orderTypeName') {
        item.options = res.list
      }
    })
    orderType.value = res.list
  } catch (error) {
    console.error('获取订单类型失败:', error)
  }
}
// 获取订单结算方式
const getSettlementType = async () => {
  try {
    const res = await queryDictData({
      pageNo: 1,
      pageSize: 100,
      dictType: 'purchase_settlement_type'
    })
    res.list = sortByField(res.list, 'sort')
    columns.value.forEach((item) => {
      if (item.key === 'settlementTypeName') {
        item.options = res.list
      }
    })
    settlementType.value = res.list
  } catch (error) {
    console.error('获取订单结算方式失败:', error)
  }
}
// 获取供应商管理
const getSupplier = async () => {
  try {
    const res = await querySupplierNew({
      pageNo: 1,
      pageSize: 100
    })
    const supplierList = res.map((item) => {
      return {
        label: item.name,
        value: item.code
      }
    })
    supplier.value = supplierList
    columns.value.forEach((item) => {
      if (item.key === 'supplierName' || item.key === 'manufacturerName') {
        item.options = supplierList
      }
    })
  } catch (error) {
    console.error('获取供应商列表失败:', error)
  }
}

const spanMap = ref({})

// 预处理：计算每个 orderNo 出现的次数和起始位置
const computeSpanMap = (data) => {
  const map = {}
  let pos = 0
  data.forEach((row, index) => {
    const key = row.orderNo
    if (!map[key]) {
      map[key] = { start: index, count: 0 }
    }
    map[key].count++
  })
  return map
}

// 合并方法
const spanMethod = ({ row, column, rowIndex, columnIndex }) => {
  const operationColIndex = selectedColumns.value.findIndex((col) => col.key === 'operation') // 找到操作列的索引
  // 合并采购订单号、采购日期、订单类型、订单结算方式、供应商、订单状态、审核状态列，通过key找对应的列索引
  const keyArr = [
    'orderNo',
    'orderDate',
    'orderTypeName',
    'settlementTypeName',
    'supplierName',
    'stateName',
    'auditStatusName'
  ]
  // 找到操作列的索引
  const getMergeColumnIndexes = () => {
    return selectedColumns.value
      .map((col, index) => (keyArr.includes(col.key) ? index : -1))
      .filter((index) => index !== -1)
  }
  if (getMergeColumnIndexes().includes(columnIndex - 1) || columnIndex === operationColIndex + 1) {
    // 只对 "订单号" 列生效
    const key = row.orderNo
    const spanInfo = spanMap.value[key]
    if (spanInfo && rowIndex === spanInfo.start) {
      return { rowspan: spanInfo.count, colspan: 1 }
    } else {
      return { rowspan: 0, colspan: 0 }
    }
  }
}
// 获取订单列表
const getOrderList = async () => {
  loading.value = true
  const { orderDate, ...restQueryParams } = queryParams.value;
  const activeMap = {
    1: '-1,1',
    2: '2,3',
    3: '',
  }
  const auditStatus = activeMap[activeName.value]  
  try {
    const res = await queryOrder({
      pageNo: currentPage.value,
      pageSize: pageSize.value,
      ...restQueryParams,
      auditStatus: restQueryParams.auditStatus || auditStatus,
    })
    tableData.value = res.list
    total.value = res.total
    // 预处理合并规则
    spanMap.value = computeSpanMap(tableData.value)
    loading.value = false
  } catch (error) {
    console.error('获取订单列表失败:', error)
    loading.value = false
  }
}
const tableRefs = ref({})
const setTableRef = (el, id) => {
  if (el) {
    tableRefs.value[id] = el;
  }
};
const handleClick = (e) => {
  // 清除选中行
  getOrderList();
}
const handleTabClick = () => {
  selectedRows.value = []
  tableRefs.value[activeName.value].clearSelection()
}
const addOrder = () => {
  console.log('新增订单')
  detailId.value = null
  // addOrderVisible.value = true
  addOrderRef.value.openDialog();
}
const handleAddOrderVisible = (val) => {
  addOrderVisible.value = val
}
const handleUpdateCell = ({ row, column, value }) => {
  console.log('更新数据:', row, column, value)
  // 这里可以进行保存到后端或本地处理
}
const handleSelectionChange = (val) => {
  console.log('选中行:', val)
  const seen = new Map()
  const unique = val.filter((item) => {
    const duplicate = seen.has(item.detailsId)
    seen.set(item.detailsId, item)
    return !duplicate
  })

  selectedRows.value = unique
}
const formatter = (row, column, cellValue, index) => {
  if (column.property === 'arrivalDate' || column.property === 'orderDate') {
    return cellValue ? moment(cellValue).format('YYYY-MM-DD') : ''
  }
  return cellValue ?? '-'
}
const edit = (row, column, cellValue, index, done) => {
  const input = document.createElement('input')
  input.value = cellValue
  input.addEventListener('blur', () => {
    done(input.value)
  })
  return input
}
// 筛选提交
const handleFilterSubmit = (formData) => {
  console.log('提交筛选:', formData)
  currentPage.value = 1
  formData.orderDateStart = formData.orderDate?.[0]
  formData.orderDateEnd = formData.orderDate?.[1]
  queryParams.value = formData
  getOrderList()
}

// 筛选重置
const handleFilterReset = (formData) => {
  currentPage.value = 1
  queryParams.value = formData
  getOrderList()
}
const handleEdit = (row) => {
  console.log('编辑行:', row)
  // 这里可以执行编辑逻辑
  detailId.value = row.id
  addOrderRef.value.openDialog();
  // addOrderVisible.value = true
}
/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const { orderDate, ...restQueryParams } = queryParams.value
    const data = await exportExc(restQueryParams)
    download.excel(data, '采购订单.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}
const handleDelete = async (row) => {
  operatRow.value = row
  await message.confirm(`确定删除当前订单？`)
  try {
    // 这里可以执行删除逻辑
    OrderDelete({
      id: operatRow.value.id
    }).then((res) => {
      ElMessage.success('删除成功')
      getOrderList()
      getNum();
    })
  } catch (error) {
    console.error('删除订单失败:', error)
  }
  // deleteVisible.value = true
}
const handleDetail = (row) => {
  detailId.value = row.id
  detailVisible.value = true
  detailType.value = 'detail'
  processInstanceId.value = row.processInstanceId
}
// const deleteRows = () => {
//   // 这里可以执行删除逻辑
//   OrderDelete({
//     id: operatRow.value.id
//   }).then((res) => {
//     deleteVisible.value = false
//     ElMessage.success('删除成功');
//     getOrderList()
//   })
// }
// 已选中列（默认全选）
const selectedColumns = ref(columns.value)

const handleUpdateColumns = (newColumns) => {
  selectedColumns.value = newColumns.filter((col) => col.visible)
}
onMounted(() => {
  getNum();
  getOrderType()
  getFrozenList()
  getSupplier()
  getSettlementType()
  getBrandList()
  getModelList()
  getSpecList()
  getOriginList()
  getOrderList()
})
</script>

<style scoped>
.table-config-container {
  position: relative;
}

.table-config-content {
  position: relative;
}

.config-btn {
  position: absolute;
  top: 16px;
  right: 10px;
  z-index: 999;
}

.table-config {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.settings-panel {
  position: absolute;
  top: 0;
  right: -300px;
  z-index: 1000;
  width: 300px;
  padding: 16px;
  background: #fff;
  box-shadow: 0 0 10px rgb(0 0 0 / 10%);
  transition: right 0.3s;
}

.settings-panel.show {
  right: 0;
}

.settings-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.column-drag-item {
  display: inline-block;
  margin-right: 10px;
  cursor: move;
}

.settings-btn {
  position: absolute;
  top: 16px;
  right: 16px;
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
</style>
