<template>
  <ContentWrap>
    <FilterForm
      v-model="columns"
      :items="columns"
      :labelWidth="130"
      :itemsPerRow="4"
      @submit="handleFilterSubmit"
      @reset="handleFilterReset"
    >
      <template #extraActions>
        <div>
          <el-button v-hasPermi="['base:goods:add']" type="primary" plain @click="openForm('create')">
            <Icon icon="ep:plus" class="mr-5px" /> 新建
          </el-button>
          <el-button v-hasPermi="['base:goods:export']" :loading="exportLoading" type="success" plain @click="handleExport">
            <Icon icon="ep:download" class="mr-5px" /> 导出Excel
          </el-button>
        </div>
      </template>
    </FilterForm>
  </ContentWrap>
  <!-- 列表 -->
  <ContentWrap class="table-config-content">
    <RightToolbar
      storage-key="purchaseOrderColumnSetting"
      class="config-btn"
      :columns="columns"
      @update:columns="handleUpdateColumns"
    />
    <el-table
      :default-sort="{ prop: 'date', order: 'descending' }"
      :data="list"
      height="550"
      border
      ref="tableRef"
      class="draggable-table"
      style="width: 100%"
      :row-key="getRowKey"
      v-loading="loading"
      @sort-change="handleSortChange"
      @selection-change="handleSelectionChange"
    >
      <el-table-column
        v-for="col in selectedColumns"
        :key="col.key"
        :prop="col.key"
        :label="col.label"
        :width="col.width || 120"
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
    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <GoodsForm :goodsTypeList="goodsTypeList" ref="formRef" @success="getList" />
</template>

<script setup lang="ts" name="wareHouse">
import { ref, computed, h, watchEffect } from 'vue'
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { WarehouseApi, WarehouseVO } from '@/api/base/warehouse'
import { sortByField } from '@/utils/common'
import {
  queryDictData,
} from '@/api/purchase'
import { checkPermi } from "@/utils/permission"; // 权限判断函数
import { queryProduct, exportProduct, delProduct } from '@/api/base/goods'
import GoodsForm from './GoodsForm/index.vue'
import { object } from 'vue-types'

/** 基础仓库信息 列表 */
defineOptions({ name: 'Warehouse' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化
// 原始列定义
const columns = ref([
  {
    key: 'productCode',
    label: '商品编码',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'productCode',
  },
   {
    key: 'productName',
    label: '商品名',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'productName',
  },
  {
    key: 'productType',
    label: '类别',
    sortable: true,
    showSearch: true,
    searchType: 'select',
    searchValue: 'productType',
  },
   {
    key: 'productShelfDate',
    label: '上新日期',
  },
   {
    key: 'productTempCode',
    label: '模板商品编码',
    sortable: true,
    width: 150,
  },
  {
    key: 'productTempName',
    label: '模板商品名',
    sortable: true,
  },
  {
    key: 'saleAmount',
    label: '单价（元）',
    sortable: true,
  },
  {
    key: 'offShelf',
    label: '是否下架',
    sortable: true,
    showSearch: true,
    searchType: 'select',
    searchValue: 'offShelf',
    options: [
      { label: '否', value: false },
      { label: '是', value: true },
    ],
  },
  {
    key: 'saleProportion',
    label: '不计算销售占比',
    sortable: true,
    width: 150,
    showSearch: true,
    searchType: 'select',
    searchValue: 'saleProportion',
    options: [
      { label: '否', value: false },
      { label: '是', value: true },
    ],
  },
  {
    key: 'saleLeastNum',
    label: '最小可销售量',
    sortable: true,
    width: 150,
  },
  {
    key: 'storeLeastAmount',
    label: '门店最低分配金额(元)',
    sortable: true,
    width: 200,
  },
  {
    key: 'earlyQuantity',
    label: '早配份数取舍系数',
    sortable: true,
    width: 150,
  },
  {
    key: 'deliveryLeastAmount',
    label: '最小配送金额（元）',
    sortable: true,
  },
  {
    key: 'oneProductAmount',
    label: '成品单个金额（元）',
    sortable: true,
  },
  {
    key: 'deliveryLeastNum',
    label: '最小配送个数',
    sortable: true,
  },
  {
    key: 'deliveryLeastWeight',
    label: '最小配送重量（kg）',
    sortable: true,
  },
  {
    key: 'emptyDiskWeight',
    label: '空盘单位销量（kg）',
    sortable: true,
  },
  {
    key: 'weightSign',
    label: '称重标识',
    sortable: true,
     showSearch: true,
    searchType: 'select',
    searchValue: 'weightSign',
    options: [
      { label: '非称重', value: false },
      { label: '称重', value: true },
    ],
  },
  {
    key: 'planDeliveryProduct',
    label: '计划外早午配商品',
    sortable: true,
    showSearch: true,
    searchType: 'select',
    searchValue: 'planDeliveryProduct',
    options: [
      { label: '否', value: false },
      { label: '是', value: true },
    ],
  },
  {
    key: 'earlyDelivery',
    label: '早晨配',
    sortable: true,
    showSearch: true,
    searchType: 'select',
    searchValue: 'earlyDelivery',
    options: [
      { label: '否', value: false },
      { label: '是', value: true },
    ],
  },
  {
    key: 'noonDelivery',
    label: '午配',
    sortable: true,
    showSearch: true,
    searchType: 'select',
    searchValue: 'noonDelivery',
    options: [
      { label: '否', value: false },
      { label: '是', value: true },
    ],
  },
  {
    key: 'productCheck',
    label: '商品复核',
    sortable: true,
    showSearch: true,
    searchType: 'select',
    searchValue: 'productCheck',
    options: [
      { label: '否', value: false },
      { label: '是', value: true },
    ],
  },
  {
    key: 'moonSalePlan',
    label: '月销售计划单品',
    sortable: true,
    showSearch: true,
    searchType: 'select',
    searchValue: 'moonSalePlan',
    options: [
      { label: '否', value: false },
      { label: '是', value: true },
    ],
  },
  {
    key: 'orderApply',
    label: '订货申报',
    sortable: true,
    showSearch: true,
    searchType: 'select',
    searchValue: 'orderApply',
    options: [
      { label: '否', value: false },
      { label: '是', value: true },
    ],
  },
  {
    key: 'orderLimit',
    label: '订货上限(kg)',
    sortable: true,
    width: 140,
  },
  {
    key: 'saleTransform',
    label: '销售转化率',
    sortable: true,
  },
  {
    key: 'emptyStatistics',
    label: '空盘统计',
    sortable: true,
    showSearch: true,
    searchType: 'select',
    searchValue: 'emptyStatistics',
    options: [
      { label: '否', value: false },
      { label: '是', value: true },
    ],
  },
  {
    key: 'pieceDelivery',
    label: '按件配送',
    sortable: true,
    showSearch: true,
    searchType: 'select',
    searchValue: 'pieceDelivery',
    options: [
      { label: '否', value: false },
      { label: '是', value: true },
    ],
  },
  {
    key: 'scaleSort',
    label: '秤排序',
    sortable: true,
  },
  {
    key: 'predictedGroup',
    label: '预测计算分组',
    sortable: true,
    width: 140,
  },
  {
    key: 'creator',
    label: '创建人',
    sortable: true,
  },
  {
    key: 'createTime',
    label: '创建时间',
    sortable: true,
  },
  {
    key: 'updater',
    label: '修改人',
    sortable: true,
  },
  {
    key: 'updateTime',
    label: '修改时间',
    sortable: true,
  },
   {
    key: 'operation',
    label: '操作',
    fixed: 'right',
    width: 180,
    render: (h, params) => {
      const baseBtns = [
        h(
          ElButton,
          {
            type: 'primary',
            link: true,
            onClick: () => openForm('detail', params.row.id)
          },
          '详情'
        ),
      ]
      const removeBtn = checkPermi(['base:goods:delete']) && h(
        ElButton,
        {
          type: 'danger',
          link: true,
          onClick: () => handleDelete(params.row.id)
        },
        '删除' // 待确认状态可以删
      )
      let otherBtns = checkPermi(['base:goods:edit']) && h(
        ElButton,
        {
          type: 'primary',
          link: true,
          onClick: () => openForm('edit', params.row.id)
        },
        '编辑'
      )
      return h('div', [...baseBtns, otherBtns, removeBtn])
    }
  },
])
const selectedColumns = ref(columns.value)

const loading = ref(true) // 列表的加载中
const list = ref<WarehouseVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  warehouseNo: undefined,
  name: undefined,
  description: undefined,
  warehouseType: undefined,
  createTime: [],
  version: undefined,
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中
const goodsTypeList = ref([])
// 获取商品类型
const getGoodsType = async () => {
  try {
    const res = await queryDictData({
      pageNo: 1,
      pageSize: 100,
      dictType: 'product_info_type'
    })
    res.list = sortByField(res.list, 'sort')
    columns.value.forEach((item) => {
      if (item.key === 'productType') {
        item.options = res.list
      }
    })
    goodsTypeList.value = res.list
  } catch (error) {
    console.error('获取商品类型失败:', error)
  }
}
const handleUpdateColumns = (newColumns) => {
  selectedColumns.value = newColumns.filter((col) => col.visible)
}
/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await queryProduct(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}
const handleFilterSubmit = (formData) => {
  Object.assign(queryParams, {
    ...queryParams,
    pageNo: 1,
    ...formData,
  })
  getList()
}
// 筛选重置
const handleFilterReset = (formData) => {
   Object.assign(queryParams, {
    pageNo: 1,
    ...formData,
  })
  getList()
}
/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm('确定删除当前商品参数？')
    // 发起删除
    await delProduct({id})
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await exportProduct(queryParams)
    download.excel(data, '商品参数.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 初始化 **/
onMounted(() => {
  getGoodsType()
  getList()
})
</script>
<style scoped>
.config-btn {
  float: right;
  margin-bottom: 10px;
}
</style>