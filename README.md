# 暖气片选型 Android 工程

## 上传到 GitHub
在 GitHub 新建一个空仓库，然后在本目录执行（替换仓库地址）：

    git init
    git add .
    git commit -m "init"
    git branch -M main
    git remote add origin https://github.com/你的用户名/radiator-apk.git
    git push -u origin main

## 下载 APK
仓库页面 → Actions → Build APK → 最新一次成功记录 → 底部 Artifacts → radiator-apk。
解压得到 app-debug.apk，传到手机安装（需允许安装未知来源应用）。

## 说明
- 这是调试版 APK，适合内部测试。每次云端构建的调试签名可能不同，更新前先卸载旧版（已保存的数据会清除）。
- 正式发布需改 applicationId，并配置固定签名打 release 包。
- 页面和计算逻辑在 app/src/main/assets/。
