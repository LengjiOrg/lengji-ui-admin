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
          <el-button v-hasPermi="['base:shop:add']" type="primary" plain @click="openForm('create')">
            <Icon icon="ep:plus" class="mr-5px" /> 新建
          </el-button>
          <el-button v-hasPermi="['base:shop:export']" :loading="exportLoading" type="success" plain @click="handleExport">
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
  <ShopForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts" name="wareHouse">
import { ref, computed, h, watchEffect } from 'vue'
import { object } from 'vue-types'
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { WarehouseApi, WarehouseVO } from '@/api/base/warehouse'
import {
  queryStore,
  exportStore,
  delStore,
} from '@/api/base/shop'
import { checkPermi } from "@/utils/permission"; // 权限判断函数
import ShopForm from './ShopForm/index.vue'

/** 基础仓库信息 列表 */
defineOptions({ name: 'Warehouse' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化
// 原始列定义
const columns = ref([
  {
    key: 'storeCode',
    label: '门店编码',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'storeCode',
  },
   {
    key: 'storeName',
    label: '门店名称',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'storeName',
  },
  {
    key: 'openTime',
    label: '开业时间',
    sortable: true,
    showSearch: true,
    searchType: 'dateRange',
    searchValue: 'openTime',
  },
  {
    key: 'beginTime',
    label: '启用时间',
    sortable: true,
    showSearch: true,
    searchType: 'dateRange',
    searchValue: 'beginTime',
  },
   {
    key: 'closeStore',
    label: '是否关店',
    sortable: true,
    width: 150,
    showSearch: true,
    searchType: 'select',
    searchValue: 'closeStore',
    options: [
      { label: '否', value: false },
      { label: '是', value: true },
    ],
  },
  {
    key: 'calculateProportion',
    label: '不计算占比',
    sortable: true,
    showSearch: true,
    searchType: 'select',
    searchValue: 'calculateProportion',
    options: [
      { label: '否', value: false },
      { label: '是', value: true },
    ],
  },
  {
    key: 'storeTempCode',
    label: '模板门店编码',
    sortable: true,
    width: 150,
  },
  {
    key: 'storeTempName',
    label: '模板门店名称',
    sortable: true,
    width: 150,
  },
  {
    key: 'region',
    label: '区域',
  },
  {
    key: 'address',
    label: '详细地址',
  },
  {
    key: 'businessPerson',
    label: '业务人员',
    sortable: true,
    width: 150,
    showSearch: true,
    searchType: 'input',
    searchValue: 'businessPerson',
  },
  {
    key: 'businessPersonAccount',
    label: '业务人员账号',
    sortable: true,
    width: 150,
    showSearch: true,
    searchType: 'input',
    searchValue: 'businessPersonAccount',
  },
  {
    key: 'storePartition',
    label: '分区',
    sortable: true,
    width: 150,
    showSearch: true,
    searchType: 'input',
    searchValue: 'storePartition',
  },
  {
    key: 'regionManage',
    label: '管理区域',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'regionManage',
  },
  {
    key: 'retailStoreCode',
    label: '带货门店编码',
    sortable: true,
    width: 140,
  },
  {
    key: 'retailStoreName',
    label: '带货门店名称',
    sortable: true,
    width: 140,
  },
  {
    key: 'belongStoreCode',
    label: '归属门店编码',
    sortable: true,
    width: 140,
  },
  {
    key: 'belongStoreName',
    label: '归属门店名称',
    sortable: true,
    width: 140,
  },
  {
    key: 'earlyLabel',
    label: '打印早配标签',
    showSearch: true,
    searchType: 'select',
    searchValue: 'earlyLabel',
    options: [
      { label: '否', value: false },
      { label: '是', value: true },
    ],
  },
  {
    key: 'noonLabel',
    label: '打印午配标签',
    showSearch: true,
    searchType: 'select',
    searchValue: 'noonLabel',
    options: [
      { label: '否', value: false },
      { label: '是', value: true },
    ],
  },
  {
    key: 'wechatAccount',
    label: '店长企微账号',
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
      const removeBtn =  checkPermi(['base:shop:delete']) && h(
        ElButton,
        {
          type: 'danger',
          link: true,
          onClick: () => handleDelete(params.row.id)
        },
        '删除' // 待确认状态可以删
      )
      let otherBtns = checkPermi(['base:shop:edit']) && h(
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

const handleUpdateColumns = (newColumns) => {
  selectedColumns.value = newColumns.filter((col) => col.visible)
}
const userList = ref([]) // 人员列表

/** 查询列表 */
const getList = async () => {
  loading.value = true
  const { openTime, beginTime, ...restQueryParams } = queryParams;
  try {
    const data = await queryStore({
      ...restQueryParams,
    })
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}
const handleFilterSubmit = (formData) => {
  // Object.assign(queryParams, {
  //   ...queryParams,
  //   pageNo: 1,
  //   ...formData,
  // })
  formData.openStartTime = formData.openTime?.[0]
  formData.openEndTime	 = formData.openTime?.[1]
  formData.beginStartTime = formData.beginTime?.[0]
  formData.beginEndTime = formData.beginTime?.[1]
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
    await message.delConfirm('确定删除当前门店？')
    // 发起删除
    await delStore({id})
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
    const { openTime, beginTime, ...restQueryParams } = queryParams;
    const data = await exportStore({...restQueryParams})
    download.excel(data, '门店维护.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>
<style scoped>
.config-btn {
  float: right;
  margin-bottom: 10px;
}
</style>