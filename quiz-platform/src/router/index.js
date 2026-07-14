import { createRouter, createWebHashHistory } from 'vue-router'
import Home from '../views/Home.vue'
import Quiz from '../views/Quiz.vue'
import QuizDetail from '../views/QuizDetail.vue'
import Result from '../views/Result.vue'
import WrongBook from '../views/WrongBook.vue'

const routes = [
  { path: '/', name: 'Home', component: Home },
  { path: '/quiz', name: 'Quiz', component: Quiz },
  { path: '/result', name: 'Result', component: Result },
  { path: '/wrongbook', name: 'WrongBook', component: WrongBook },
  { path: '/quiz/detail/:id', name: 'QuizDetail', component: QuizDetail }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router
