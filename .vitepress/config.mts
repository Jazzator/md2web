import { defineConfig } from 'vitepress'
import { withSidebar } from 'vitepress-sidebar'

const vitePressOptions = {
  srcDir: './md_help_web',
  title: 'Tornado 2.0 help',
  description: 'Справочная документация по программному пакету «Торнадо 2.0»',
  themeConfig: {
    nav: [
      { text: 'Home', link: '/' },
      { text: 'Example', link: '/example1/example1' }
    ],

    socialLinks: [
      { icon: 'github', link: 'https://github.com/vuejs/vitepress' }
    ] 
  },
  markdown: {
    math: true
  }
}

const vitePressSidebarOptions = {
  documentRootPath: '/md_help_web',  // папка, которую сканируем
  collapsed: true,                   // чтобы меню было раскрыто
  capitalizeFirst: true,             // первая буква заглавная
  useTitleFromFileHeading: true,     // брать заголовок из H1 файла
  useFolderTitleFromIndexFile: true, // название папки из её index.md
  excludePattern: ['index.md'],      // чтобы index.md не дублировался в сайдбаре (он будет главной страницей)
  // excludeByFolderDepth: 3.        // чтобы ограничить глубину структуры папок
}

export default defineConfig(withSidebar(vitePressOptions, vitePressSidebarOptions))