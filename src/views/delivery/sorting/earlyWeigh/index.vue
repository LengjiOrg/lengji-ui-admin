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
      <template #extraFilter>
        <el-form-item
          key="todayDate"
          label="今日日期"
        >
        <el-date-picker
            v-model="todayDate"
            type="date"
            disabled
            placeholder="请选择"
            value-format="YYYY-MM-DD"
            class="!w-240px"
          />
        </el-form-item>
        <el-form-item
          key="todayDate"
          label="销售日期"
        >
          <el-date-picker
            v-model="saleDate"
            type="date"
            :clearable="false"
            placeholder="请选择"
            value-format="YYYY-MM-DD"
            class="!w-240px"
          />
        </el-form-item>
      </template>
      <template #extraActions>
        <div>
          <el-button v-hasPermi="['delivery:route:export']" :loading="exportLoading" type="success" plain @click="handleExport">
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

<script setup lang="ts" name="earlyWeigh">
import { ref, computed, h, watchEffect } from 'vue'
import dayjs from 'dayjs'
import { sortingApi } from '@/api/delivery/sorting'
import download from '@/utils/download'

const message = useMessage() // 消息弹窗

const saleDate = ref(dayjs().format('YYYY-MM-DD')) // ✅ 默认显示今天，格式 YYYY-MM-DD
const todayDate = computed(() => {
  if (!saleDate.value) return ''
  return dayjs(saleDate.value).subtract(1, 'day').format('YYYY-MM-DD')
})
// 原始列定义
const columns = ref([
  {
    key: 'storeCode',
    label: '店铺编码',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'storeCode',
  },
  {
    key: 'storeName',
    label: '门店',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'storeName',
  },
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
    label: '商品',
    showSearch: true,
    searchType: 'input',
    searchValue: 'productName',
  },
  {
    key: 'price',
    label: '单价',
    sortable: true,
  },
  {
    key: 'morningPlanIncludeOrder',
    label: '早配计划',
    sortable: true,
  },
  {
    key: 'isSortName',
    label: '分拣',
    sortable: true,
    showSearch: true,
    searchType: 'select',
    searchValue: 'isSort',
    options: [
      { label: '是', value: true },
      { label: '否', value: false },
    ],
    render: (h, params) => {
      return h('div', [
        h(
          ElTag,
          {
            type: params.row.isSort ? 'success' : 'primary',
          },
          params.row.isSortName || '-'
        )
      ])
    }
  },
  {
    key: 'actualWeight',
    label: '实际称重量',
    sortable: true
  },
  {
    key: 'operatorName',
    label: '称重人员',
  },
  {
    key: 'scaleCode',
    label: '秤编码',
    sortable: true,
  },
  {
    key: 'isDistributeName',
    label: '下发门店',
    sortable: true,
    showSearch: true,
    searchType: 'select',
    searchValue: 'isDistribute',
    options: [
      { label: '是', value: true },
      { label: '否', value: false },
    ],
    render: (h, params) => {
      return h('div', [
        h(
          ElTag,
          {
            type: params.row.isDistribute ? 'success' : 'primary',
          },
          params.row.isDistributeName || '-'
        )
      ])
    }
  }
])
const selectedColumns = ref(columns.value)

const handleUpdateColumns = (newColumns) => {
  selectedColumns.value = newColumns.filter((col) => col.visible)
}

const loading = ref(true) // 列表的加载中
const list = ref([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  customTime: undefined,
  state: undefined,
  creator: undefined,
  receiptNo: undefined
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

const getList = async () => { 
  loading.value = true
  try {
    const params = {
      ...queryParams,
      resultDate: saleDate.value
    }
    const res = await sortingApi.getMorningResult(params)
    console.log('res',res);
    
    if (res) {
      list.value = res.list || []
      total.value = res.total || 0
    } else {
      message.error(res.message)
    }
  } catch (error) {
    console.error('获取列表失败:', error)
  } finally {
    loading.value = false
  }
}
const handleFilterSubmit = (formData) => {
  Object.assign(queryParams, {
    ...queryParams,
    pageNo: 1,
    ...formData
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
/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
     const { customTime, ...rest } = queryParams;
    const data = await sortingApi.exportMorning({...rest, resultDate: saleDate.value})
    download.excel(data, '早配称重返回.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}
onMounted(() => {
  getList()
})
</script>