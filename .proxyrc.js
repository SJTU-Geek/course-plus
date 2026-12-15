const { createProxyMiddleware } = require("http-proxy-middleware");
const serveStatic = require('serve-static')

module.exports = function (app) {
    app.use('/course-plus-data', serveStatic('public/course-plus-data'))

    let loggedIn = false

    // 与线上一致：/auth/sjtu/login/?next=… 登录后跳回 next
    app.use('/auth/sjtu/login/', (req, res) => {
        loggedIn = true
        res.redirect(req.query.next || '/')
    })

    // 与线上 /api/course-plus/enrolled/ 的响应结构一致
    app.use('/api/course-plus/enrolled/', (req, res) => {
        if (loggedIn) {
            setTimeout(() => res.json({
                success: true,
                code: 0,
                data: {
                    semester: req.query.semester || null,
                    count: 2,
                    lessons: ["(2020-2021-2)-EI314-1", "(2020-2021-2)-IS305-1"].map(x => ({ class_name: x }))
                },
                error_code: null,
                message: 'ok'
            }), 500)
        } else {
            res.status(401).json({
                success: false,
                code: 401,
                data: null,
                error_code: 'UNAUTHORIZED',
                message: '需要登录后才能访问'
            })
        }
    })
};