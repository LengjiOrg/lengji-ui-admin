import request from '@/config/axios'

export const queryShop = async () => {
  return await request.get({ url: `/erp/forecast/queryShop` })
}

export const queryItem = async () => {
  return await request.get({ url: `/erp/forecast/queryItem` })
}
