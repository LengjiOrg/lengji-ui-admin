<template>
  <ContentWrap>
    <section-title>基础信息</section-title>
    <el-form :model="form" label-width="100px">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="仓库名称：">
            <span>{{ form.warehouseName }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="操作员：">
            <span>{{ form.operationUser }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="盘点日期：">
            <span>{{ form.endDate }}</span>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="仓库编码：">
            <span>{{ form.warehouseNo }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="秤编号：">
            <span>{{ form.scaleCode }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="盘点时间：">
            <span>{{ form.operationTime }}</span>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <section-title>库存明细</section-title>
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
    </ContentWrap>
  </div>
  </ContentWrap>
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import {
  queryDaySnapshot, exportDaySnapshot
} from '@/api/stock/batchNum'
import { useRoute } from 'vue-router'
import { useLoadBaseData } from '@/views/purchaseManage/order/useLoadBaseData'
import download from '@/utils/download'

const message = useMessage() // 消息弹窗

const route = useRoute()
const { loadAllBaseData } = useLoadBaseData()

const form = reactive({
  warehouseName: '',
  warehouseNo: '',
  endDate: '',
  operationTime: '',
  operationUser: '',
  scaleCode: ''
});
const exportLoading = ref(false) // 导出的加载中
const queryParams = ref({})
const tableData = ref([]);
const brandList = ref([])
const modelList = ref([])
const originList = ref([])
const specList = ref([])
const loadData = async () => {
  return await loadAllBaseData()
}
// 原始列定义
const columns = ref([
  {
    key: 'materialCode',
    label: '物料编码',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'materialCode',
    width: 160,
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
    key: 'batchNum',
    label: '物料批次号',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'batchNum',
    width: 160
  },
  {
    key: 'brand',
    label: '品牌',
    sortable: true,
    showSearch: true,
    searchType: 'select',
    searchValue: 'brand',
    width: 120,
  },
   {
    key: 'model',
    label: '型号',
    sortable: true,
    showSearch: true,
    width: 140,
    searchType: 'select',
    searchValue: 'model',
  },
  {
    key: 'spec',
    label: '规格',
    sortable: true,
    width: 160,
    showSearch: true,
    searchType: 'select',
    searchValue: 'spec',
  },
  {
    key: 'origin',
    label: '产地',
    sortable: true,
    width: 120,
    showSearch: true,
    searchType: 'select',
    searchValue: 'origin',
  },
  {
    key: 'quantity',
    label: '现存数量',
    width: 120
  },
   {
    key: 'unitName',
    label: '数量单位',
  },
  {
    key: 'piecesQty',
    label: '现存件数',
  },
   {
    key: 'piecesUnitName',
    label: '件数单位',
  }
])
const selectedColumns = ref(columns.value)
const handleUpdateColumns = (newColumns) => {
  selectedColumns.value = newColumns.filter((col) => col.visible)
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
// 获取详情信息
const getDetail = async () => {
  try {
    const { ...restQueryParams } = queryParams.value;
    const num = route.query.warehouseNo as string
    const endDateRoute = route.query.endDate as string
    const warehouseNameRoute = route.query.warehouseName as string
    const res = await queryDaySnapshot({
      endDate: endDateRoute,
      warehouseNo: num,//: '原材料一号库',
      warehouseName: warehouseNameRoute,
      ...restQueryParams
    });

    const { warehouseNo, warehouseName, endDate, operationTime, operationUser, scaleCode } = res;
    Object.assign(form, {
      warehouseNo,
      warehouseName,
      endDate,
      operationTime,
      operationUser,
      scaleCode
    });
    tableData.value = res.inventoryDaySnapshotInfoList;
  } catch (error) {
    console.error('获取详情失败:', error);
  }
};
const handleFilterReset = (formData) => {
  queryParams.value = formData
  getDetail()
}
// 筛选提交
const handleFilterSubmit = (formData) => {
  queryParams.value = formData
  getDetail()
}
/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const { ...restQueryParams } = queryParams.value;
    const num = route.query.warehouseNo as string
    const endDateRoute = route.query.endDate as string
    const warehouseNameRoute = route.query.warehouseName as string
    const data = await exportDaySnapshot({
      endDate: endDateRoute,
      warehouseNo: num,//: '原材料一号库',
      warehouseName: warehouseNameRoute,
      ...restQueryParams
    })
    download.excel(data, '库存明细.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}
onMounted(async () => {
  const datas: Record<string, any> = await loadData();
  brandList.value = datas?.brand || []
  modelList.value = datas?.model || []
  originList.value = datas?.origin || []
  specList.value = datas?.spec || []
  updateColumns();
  getDetail();
});
</script>

<style scoped>
.config-btn {
  float: right;
  margin-bottom: 10px;
}
</style>