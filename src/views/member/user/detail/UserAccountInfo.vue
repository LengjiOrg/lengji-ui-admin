<template>
  <div class="account-info">
    <el-row :gutter="16">
      <el-col :span="8">
        <div class="info-item">
          <div class="label">钱包余额</div>
          <div class="value">¥{{ wallet.balance || 0 }}</div>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="info-item">
          <div class="label">累计充值</div>
          <div class="value">¥{{ wallet.totalRecharge || 0 }}</div>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="info-item">
          <div class="label">累计消费</div>
          <div class="value">¥{{ wallet.totalExpense || 0 }}</div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script lang="ts" setup>
defineOptions({ name: 'UserAccountInfo' })

const props = defineProps<{
  user: any
  wallet: any
}>()
</script>

<style lang="scss" scoped>
.account-info {
  .info-item {
    padding: 16px;
    text-align: center;

    .label {
      margin-bottom: 8px;
      font-size: 14px;
      color: #666;
    }

    .value {
      font-size: 18px;
      font-weight: bold;
      color: #333;
    }
  }
}
</style>
