import request from '@/utils/request';
import type { FormSchema } from '@/types/schema';
import { generateFormId } from '@/core/store';
import { uploadTestDemoTemplate } from '@/templates/recommend';

export interface ApiResponse<T = any> {
  code: number | string;
  success: boolean;
  data: T;
  msg?: string;
  message?: string;
}

export const FormAPI = {
  /** 保存表单模板 */
  async saveTemplate(schema: FormSchema): Promise<ApiResponse<{ id: string; updatedAt: string; schema?: FormSchema }>> {
    try {
      const res = await request.post<any, any>('/pc/form/saveTemplate', { schema });
      if (res && (res.code === 0 || res.code === 200 || res.code === 'SYS_SUCCESS')) {
        return {
          code: 200,
          success: true,
          data: res.data || {
            id: schema.meta.formId || generateFormId(schema.meta.profileType, schema.meta.source),
            updatedAt: new Date().toISOString()
          },
          message: res.msg || res.message || '保存成功'
        };
      }
      return {
        code: res?.code || 500,
        success: false,
        data: res?.data,
        message: res?.msg || res?.message || '保存失败'
      };
    } catch (err: any) {
      return {
        code: err?.response?.status || 500,
        success: false,
        data: null as any,
        message: err?.response?.data?.msg || err?.message || '保存失败'
      };
    }
  },

  /** 获取表单模板 */
  async getTemplate(id: string): Promise<ApiResponse<{ id: string; schema: FormSchema | null; logoConfig?: { logo?: string; icon?: string; title?: string } }>> {
    if (!id || id === 'default') {
      return {
        code: 400,
        success: false,
        data: { id: '', schema: null },
        message: '未指定表单ID'
      };
    }

    if (id === 'upload_test_demo') {
      return {
        code: 200,
        success: true,
        data: {
          id,
          schema: JSON.parse(JSON.stringify(uploadTestDemoTemplate))
        }
      };
    }

    try {
      const res = await request.get<any, any>(`/pc/form/getTemplate?id=${encodeURIComponent(id)}`);
      if (res && (res.code === 0 || res.code === 200) && res.data?.schema) {
        return {
          code: 200,
          success: true,
          data: {
            id,
            schema: res.data.schema,
            logoConfig: res.data.logo_config
          }
        };
      }
      return {
        code: res?.code || 404,
        success: false,
        data: { id, schema: null },
        message: res?.msg || res?.message || '未找到指定表单'
      };
    } catch (e: any) {
      return {
        code: 500,
        success: false,
        data: { id, schema: null },
        message: e?.message || '获取表单失败'
      };
    }
  },

  /** 发布表单 */
  async publishForm(schema: FormSchema): Promise<ApiResponse<{ url: string }>> {
    try {
      const res = await request.post<any, any>('/pc/form/publish', { schema });
      if (res && (res.code === 0 || res.code === 200 || res.success)) {
        let finalUrl = res.data?.url || '';
        if (typeof window !== 'undefined' && finalUrl.startsWith('/')) {
          finalUrl = `${window.location.origin}${finalUrl}`;
        }
        return {
          code: 200,
          success: true,
          data: { url: finalUrl },
          message: res.msg || '发布成功'
        };
      }
      if (res && (res.code !== 0 && res.code !== 200)) {
        return {
          code: res.code || 400,
          success: false,
          data: null as any,
          message: res.msg || res.message || '发布失败'
        };
      }
    } catch (e: any) {
      if (e?.response?.data?.msg) {
        return {
          code: e.response.status || 400,
          success: false,
          data: null as any,
          message: e.response.data.msg
        };
      }
      return {
        code: e?.response?.status || 500,
        success: false,
        data: null as any,
        message: e?.message || '发布失败'
      };
    }

    return {
      code: 500,
      success: false,
      data: null as any,
      message: '发布失败'
    };
  }
};

export interface UserSessionData {
  uid: number;
  nickname: string;
  avatar?: string;
  email?: string;
  orgId: number;
  companyName: string;
  brandLogo?: string;
  brandIcon?: string;
  token?: string;
  language?: 'zh' | 'en';
}

export const UserAPI = {
  /** 获取当前登录态与机构信息 */
  async getCurrentUser(): Promise<ApiResponse<UserSessionData>> {
    try {
      const res = await request.get<any, any>('/pc/user/authInfo', { silent: true } as any);
      const user = res?.data?.user;
      if ((res?.code === 0 || res?.code === 200) && user) {
        return {
          code: 200,
          success: true,
          data: {
            uid: user.uid,
            nickname: user.nickname,
            avatar: user.avatar,
            email: user.email,
            orgId: user.org_id,
            companyName: user.company_name,
            brandLogo: user.brand_logo || '',
            brandIcon: user.brand_icon || '',
            language: user.language
          }
        };
      }
    } catch (_) {
      // 鉴权失败或网络异常
    }

    return {
      code: 401,
      success: false,
      data: {
        uid: 0,
        nickname: '',
        avatar: '',
        email: '',
        orgId: 0,
        companyName: '',
        language: 'zh'
      },
      message: '未获取到登录信息'
    };
  }
};
