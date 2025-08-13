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
            :width="col.width"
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
import { sortByField } from '@/utils/common'
import {
  queryMaterialDay, exportMaterialDay
} from '@/api/stock/batchNum'
import router from '@/router'

const { loadAllBaseData } = useLoadBaseData()
const brandList = ref([])
const modelList = ref([])
const originList = ref([])
const specList = ref([])
// 原始列定义
const columns = ref([
  {
    key: 'groupName',
    label: '盘点分组',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'groupName',
    width: 160,
  },
  {
    key: 'warehouseName',
    label: '仓库名称',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'warehouseName',
    width: 160
  },
  {
    key: 'warehouseNo',
    label: '仓库编码',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'warehouseNo',
    width: 160
  },
  {
    key: 'endDate',
    label: '盘点日期',
    sortable: true,
    showSearch: true,
    searchType: 'dateRange',
    searchValue: 'endDate',
    width: 120,
  },
   {
    key: 'operationTime',
    label: '盘点时间',
    sortable: true,
    showSearch: true,
    width: 140,
    searchType: 'dateRange',
    searchValue: 'operationTime',
  },
  {
    key: 'operationUser',
    label: '操作员',
    sortable: true,
    width: 160
  },
  {
    key: 'scaleCode',
    label: '秤编码',
    sortable: true,
    width: 120
  },
  {
    key: 'updater',
    label: '修改人',
    width: 120
  },
   {
    key: 'creator',
    label: '创建人',
  },
  {
    key: 'updateTime',
    label: '修改时间',
  },
   {
    key: 'createTime',
    label: '创建时间',
  },
   {
    key: 'operation',
    label: '操作',
    render: (h, params) => {
      const baseBtns = [
        h(
          ElButton,
          {
            type: 'primary',
            link: true,
            onClick: () => openDetail(params.row)
          },
          '详情'
        )
      ]
      return h('div', [...baseBtns])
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
const formatter = (row, column, cellValue, index) => {
  return cellValue || '-'
}
const openDetail = (item) => {
  // 打开详情页面
  // operatRow.value = id
  router.push(`/stock/stockCheck/InventoryDetail?warehouseName=${item.warehouseName}&warehouseNo=${item.warehouseNo}&endDate=${item.endDate}`)
}
/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const { storageTime, weighTime, ...restQueryParams } = queryParams.value;
    const data = await exportMaterialDay({
      queryType: 1,
      ...restQueryParams
    })
    download.excel(data, '节点库存快照.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}
const handleUpdateColumns = (newColumns) => {
  selectedColumns.value = newColumns.filter((col) => col.visible)
}
const getList = async () => {
  loading.value = true
  const { endDate, operationTime, ...restQueryParams } = queryParams.value;
  try {
    const res = await queryMaterialDay({
      pageNo: currentPage.value,
      pageSize: pageSize.value,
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
  formData.endStartDate = formData.endDate?.[0]
  formData.endEndDate	 = formData.endDate?.[1]
  formData.operationStartTime = formData.operationTime?.[0]
  formData.operationEndTime = formData.operationTime?.[1]
  queryParams.value = formData
  getList()
}
onMounted(async () => {
  getList()
})
</script>
<style scoped>
.config-btn {
  float: right;
  margin-bottom: 10px;
}
</style>