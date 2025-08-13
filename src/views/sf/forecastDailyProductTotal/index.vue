<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="100px"
    >
      <el-form-item label="预测日期" prop="forecastDate">
        <el-date-picker
          v-model="queryParams.forecastDate"
          value-format="YYYY-MM-DD"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          :shortcuts="shortcuts"
          class="!w-220px"
          :clearable="false"
        />
      </el-form-item>

      <el-form-item label="预测历史数据" prop="restoreEmptyType">
        <el-select v-model="queryParams.restoreEmptyType" class="!w-240px" @change="handleQuery">
          <el-option
            v-for="dict in restoreEmptyTypeList"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="统计维度" prop="type">
        <el-select v-model="queryParams.type" class="!w-240px" @change="handleQuery">
          <el-option
            v-for="dict in typeList"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          plain
          @click="openForm('create')"
          v-hasPermi="['erp:forecast-daily-product-total:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>

        <el-button type="primary" plain @click="genDailyProduct()"> 生成预测量 </el-button>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <!-- <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button> -->
        <el-button
          type="success"
          plain
          @click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['erp:forecast-daily-product-total:export']"
        >
          <Icon icon="ep:download" class="mr-5px" /> 导出
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-auto-resizer>
      <template #default="{ width }">
        <el-table-v2
          fixed
          v-loading="loading"
          :columns="columns"
          :data="listData"
          :width="width"
          :height="560"
        />
        <el-table :data="[totalPriceData]" :show-header="false" style="width: 100%">
          <el-table-column
            v-for="col in totalColumns"
            :key="col.prop"
            :prop="col.prop"
            :label="col.label"
            :width="col.width"
          />
        </el-table>
      </template>
    </el-auto-resizer>
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <ForecastDailyProductTotalForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import download from '@/utils/download'
import {
  ForecastDailyProductTotalApi,
  ForecastDailyProductTotalVO
} from '@/api/sf/forecastDailyProductTotal'
import ForecastDailyProductTotalForm from './ForecastDailyProductTotalForm.vue'
import { AnyColumn } from 'element-plus/es/components/table-v2/src/common'

/** ERP 预测模型-每日商品预测总量 列表 */
defineOptions({ name: 'ForecastDailyProductTotal' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(false) // 列表的加载中
const list = ref<ForecastDailyProductTotalVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const today = dayjs()

const queryParams = reactive({
  forecastDate: [],
  restoreEmptyType: 0,
  type: 0
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

const restoreEmptyTypeList = [
  {
    label: '原始数据',
    value: 0
  },
  {
    label: '空盘还原',
    value: 1
  }
]

const typeList = [
  {
    label: '不分组',
    value: 0
  },
  {
    label: '分组',
    value: 1
  }
]

const shortcuts = [
  {
    text: '后7天',
    value: () => [
      today.startOf('week').format('YYYY-MM-DD'),
      today.endOf('week').format('YYYY-MM-DD')
    ]
  }
]

const generateColumns = (dates: any[]) => {
  const baseColumns = [
    { key: 'itemName', title: '品名', dataKey: 'itemName', width: 100, fixed: true as const }
  ]

  const dateColumns = dates.map((date) => {
    const keyTransformed = `星期${getWeekDay(date)}-${processTimestamp(date)}`

    return {
      key: keyTransformed,
      title: '',
      headerCellRenderer: () =>
        h('div', {
          innerHTML: `星期${getWeekDay(date)}` + '<br/>' + `${processTimestamp(date)}`
        }),
      dataKey: keyTransformed,
      width: 100
    }
  })

  return [...baseColumns, ...dateColumns]
}

const listData = ref<object[]>([])
const columns = ref<AnyColumn[]>([])
const totalPriceData = ref<Record<string, number | string>>({})
const totalColumns = ref<AnyColumn[]>([])
const processTimestamp = (timestamp: number) => {
  const date = new Date(timestamp)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const getWeekDay = (timestamp: number) => {
  const date = new Date(timestamp)
  const weekdays = ['日', '一', '二', '三', '四', '五', '六']
  const weekday = weekdays[date.getDay()]
  return weekday
}
/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const TotalPrice =
      await ForecastDailyProductTotalApi.getForecastDailyProductTotalPrice(queryParams)

    const priceRecord = TotalPrice.reduce(
      (acc, item) => {
        acc[item.forecastDate] = item.amount
        return acc
      },
      {} as Record<string, number | string>
    ) // 更新 totalPriceData

    totalPriceData.value = {
      totalLabel: '总价',
      ...priceRecord
    } as Record<string, number | string>

    totalColumns.value = Object.keys(totalPriceData.value).map((date) => ({
      prop: date,
      label: date,
      width: 100
    }))

    console.log(totalPriceData.value)
    const data = await ForecastDailyProductTotalApi.getForecastDailyProductTotalPage(queryParams)
    list.value = data.list
    total.value = data.total
    const uniqueDates = [...new Set(data.list.map((item) => item.forecastDate))] as string[]

    const formattedData = data.list.reduce((acc, item) => {
      let key = item.itemName

      if (!acc[key]) {
        acc[key] = {
          itemName: item.itemName
        }
      }

      acc[key][`星期${getWeekDay(item.forecastDate)}-${processTimestamp(item.forecastDate)}`] =
        item.forecastDailyItemTotal
      return acc
    }, {})

    columns.value = generateColumns(uniqueDates)

    listData.value = [...Object.values<Record<string, any>>(formattedData)]
  } finally {
    loading.value = false
  }
}
/** 搜索按钮操作 */
const handleQuery = () => {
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

const genDailyProduct = async () => {
  loading.value = true
  try {
    if (queryParams.forecastDate.length != 0) {
      await ForecastDailyProductTotalApi.genForecastDailyProductTotal(queryParams)
      getList()
    } else {
      message.error('请选择日期')
    }
  } finally {
    loading.value = false
  }
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await ForecastDailyProductTotalApi.deleteForecastDailyProductTotal(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    if (queryParams.forecastDate.length != 0) {
      // 导出的二次确认
      await message.exportConfirm()
      // 发起导出
      exportLoading.value = true
      const data = await ForecastDailyProductTotalApi.exportForecastDailyProductTotal(queryParams)
      download.excel(data, 'ERP 预测模型-每日商品预测总量.xls')
    } else {
      message.error('请选择日期')
    }
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 初始化 **/
onMounted(() => {})
</script>
