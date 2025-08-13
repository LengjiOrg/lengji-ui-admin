<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="68px"
    >
      <el-form-item label="时间范围" prop="orderDate">
        <el-date-picker
          v-model="queryParams.times"
          :shortcuts="defaultShortcuts"
          class="!w-240px"
          end-placeholder="结束日期"
          start-placeholder="开始日期"
          type="daterange"
          value-format="YYYY-MM-DD"
          @change="handleQuery"
        />
      </el-form-item>
      <el-form-item label="时间间隔" prop="interval">
        <el-select
          v-model="queryParams.interval"
          class="!w-240px"
          placeholder="类型"
          @change="handleQuery"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.STATICS_DATE_INTERVAL)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="统计维度" prop="dimension">
        <el-select
          v-model="queryParams.dimension"
          class="!w-240px"
          placeholder="维度类型"
          @change="handleQuery"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.STATICS_DIMENSION)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="模型预测" prop="modelPrediction">
        <el-select
          v-model="queryParams.modelprediction"
          clearable
          filterable
          class="!w-240px"
          placeholder="选择是否参与模型预测"
          @change="handleQuery"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.STATICS_MODEL_PREDICTION)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="筛选辅料" prop="sauceFlag">
        <el-select v-model="queryParams.sauceFlag" class="!w-240px" @change="handleQuery">
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.STATICS_AUXILIARY_MATERIALS)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="数据分类" prop="samePeriodType">
        <el-select v-model="queryParams.samePeriodType" class="!w-240px" @change="handleQuery">
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.STATICS_DATA_CATEGORY)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="门店" prop="shopCodeList">
        <el-select
          v-model="queryParams.shopCodeList"
          class="!w-240px"
          placeholder="门店"
          @change="handleQuery"
          multiple
          clearable
        >
          <el-option
            v-for="dict in shopList"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="单品" prop="itemCodeList">
        <el-select
          v-model="queryParams.itemCodeList"
          class="!w-240px"
          placeholder="单品"
          @change="handleQuery"
          multiple
          clearable
        >
          <el-option
            v-for="dict in productList"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="占比" prop="staticsProportion">
        <el-select
          v-model="queryParams.staticsProportion"
          clearable
          class="!w-240px"
          @change="handleQuery"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.STATICS_FORECAST_PROPORTION)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item>
        <el-button @click="handleQuery">
          <Icon class="mr-5px" icon="ep:search" />
          查询
        </el-button>
        <el-button @click="resetQuery">
          <Icon class="mr-5px" icon="ep:refresh" />
          重置
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <el-col>
    <el-tabs v-model="activeTab">
      <!-- 品类趋势 -->
      <el-tab-pane label="品类趋势" lazy name="singleProductTrend">
        <SingleProductTrend ref="productTrendRef" :query-params="queryParams" />
      </el-tab-pane>
      <!-- 门店趋势 -->
      <el-tab-pane label="门店趋势" lazy name="storeTrend">
        <StoreTrend ref="storeTrendRef" :query-params="queryParams" />
      </el-tab-pane>
    </el-tabs>
  </el-col>
</template>

<script lang="ts" setup>
import { beginOfDay, defaultShortcuts, endOfDay, formatDate } from '@/utils/formatTime'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { queryShop, queryItem } from '@/api/sf'
import SingleProductTrend from './components/SingleProductTrend.vue'
import StoreTrend from './components/storeTrend.vue'

defineOptions({ name: 'SalesTrend' })

const productTrendRef = ref()
const storeTrendRef = ref()

const shopList = ref([]) // 门店列表
const productList = ref([])
const activeTab = ref('singleProductTrend') // 活跃标签
const queryFormRef = ref() // 搜索的表单
const queryParams = reactive({
  interval: 1, // WEEK, 周
  times: [
    // 默认显示最近一周的数据
    formatDate(beginOfDay(new Date(new Date().getTime() - 3600 * 1000 * 24 * 30)), 'YYYY-MM-DD'),
    formatDate(endOfDay(new Date(new Date().getTime() - 3600 * 1000 * 24)), 'YYYY-MM-DD')
  ],
  dimension: 1,
  shopCodeList: [],
  itemCodeList: [],
  samePeriodType: 5,
  modelprediction: '',
  staticsProportion: undefined,
  sauceFlag: 0
})

watch(activeTab, () => {
  handleQuery()
})
// 获取门店列表
const getShopList = async () => {
  try {
    const res = await queryShop()
    shopList.value = res
  } catch (error) {
    console.error('获取门店列表失败:', error)
  }
}
// 获取单品列表
const getItemList = async () => {
  try {
    const res = await queryItem()
    productList.value = res
  } catch (error) {
    console.error('获取单品列表失败:', error)
  }
}
/** 搜索按钮操作 */
const handleQuery = () => {
  switch (activeTab.value) {
    case 'singleProductTrend':
      productTrendRef.value?.loadData?.()
      break
    case 'storeTrend':
      storeTrendRef.value?.loadData?.()
  }
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

onMounted(() => {
  getShopList()
  getItemList()
})
</script>
