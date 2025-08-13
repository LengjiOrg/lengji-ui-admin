<template>
  <ContentWrap>
    <FilterForm
      v-model="columns"
      :items="columns"
      :labelWidth="100"
      :itemsPerRow="4"
      @submit="handleFilterSubmit"
      @reset="handleFilterReset"
    >
      <template #extraActions>
        <div>
          <el-button :loading="exportLoading" type="success" plain @click="handleExport">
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
        :width="col.width"
        :fixed="col.fixed"
        :edit="edit"
        :sortable="col.sortable"
        :formatter="col.formatter || formatter"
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
</template>
<script setup lang="ts" name="wareHouse">
import { ref, computed, h, watchEffect } from 'vue'
import download from '@/utils/download'
import { queryBatchNum, exportBatch } from '@/api/stock/batchNum'
import { get } from 'min-dash'

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化
// 原始列定义
const columns = ref([
  {
    key: 'materialCode',
    label: '物料编码',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'materialCode'
  },
  {
    key: 'materialName',
    label: '物料名称',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'materialName',
  },
  {
    key: 'batchNum',
    label: '物料批次号',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'batchNum',
  },
  {
    key: 'batchIndex',
    label: '物料批次序号',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'batchIndex',
  },
  {
    key: 'isActiveName',
    label: '是否失效',
    sortable: true,
    showSearch: true,
    searchType: 'select',
    searchValue: 'isActive',
    options: [
      { label: '是', value: '1' },
      { label: '否', value: '2' },
    ],
    render: (h, params) => {
      return h('div', [
        h(
          ElTag,
          {
            type: params.row.isActive ? 'danger' : 'success',
          },
          params.row.isActiveName || '-'
        )
      ])
    }
  },
])
const selectedColumns = ref(columns.value)

const loading = ref(true) // 列表的加载中
const list = ref([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
})
const handleUpdateColumns = (newColumns) => {
  selectedColumns.value = newColumns.filter((col) => col.visible)
}
const exportLoading = ref(false) // 导出的加载中
/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const { ...rest } = queryParams;
    const data = await exportBatch({...rest})
    download.excel(data, '物料批次序号.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}
/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const { ...rest } = queryParams;
    const data = await queryBatchNum({...rest})
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}
// 筛选提交
const handleFilterSubmit = (formData) => {
  const isActive = formData.isActive == 1 ? true : false
  Object.assign(queryParams, {
    pageNo: 1,
    ...formData,
    isActive
  })
  getList()
}
// 筛选重置
const handleFilterReset = (formData) => {
  Object.assign(queryParams, {
    pageNo: 1,
    ...formData
  })
  getList()
}
onMounted(() => {
  getList()
})
</script>
<style scoped>
.table-config-content {
  position: relative;
}
.config-btn {
  position: absolute;
  top: 16px;
  right: 10px;
  z-index: 999;
}
</style>