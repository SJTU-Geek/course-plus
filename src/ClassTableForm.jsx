import sortBy from 'lodash/sortBy'
import sumBy from 'lodash/sumBy'
import uniqBy from 'lodash/uniqBy'
import React, { useEffect, useState } from 'react'
import Alert from 'react-bootstrap/Alert'
import Form from 'react-bootstrap/Form'
import { useLocation, useParams } from 'react-router-dom'

import ExportICSForm from './ExportICS'
import { PENDING_SYNC_KEY, useLessonData } from './Utils'

export default ({
  sjtuLesson,
  dataLoading,
  syncFromISJTU,
  syncError,
  setSyncError,
  colorMapping,
  starLesson,
  setStarLesson,
}) => {
  const { semester } = useParams()
  const location = useLocation()
  const { data: lessons } = useLessonData(semester)

  // 从 jAccount 授权回跳后自动继续同步；授权失败（?error=）时直接提示
  useEffect(() => {
    const pending = window.sessionStorage.getItem(PENDING_SYNC_KEY)
    if (!pending) return
    window.sessionStorage.removeItem(PENDING_SYNC_KEY)
    if (pending !== semester) return
    const authError = new URLSearchParams(location.search).get('error')
    if (authError) {
      setSyncError(`jAccount 授权失败：${authError}`)
    } else {
      syncFromISJTU(semester)
    }
  }, [])

  const onSyncClick = () => {
    syncFromISJTU(semester)
  }

  const addToStar = () => {
    const set = new Set(starLesson)
    sjtuLesson.forEach((lesson) => {
      set.add(lesson)
    })
    setStarLesson(set)
  }

  const syncErrorAlert = syncError && (
    <Alert variant='danger' dismissible onClose={() => setSyncError('')}>
      {syncError}
    </Alert>
  )

  if (lessons) {
    const sjtuLessonObj = sortBy(
      lessons.filter((lesson) => sjtuLesson.has(lesson.jxbmc)),
      'kch'
    )

    return (
      <>
        {syncErrorAlert}
        <div className='mb-1 row'>
          <div className='col-12'>
            本学期课程 (共{' '}
            {sumBy(uniqBy(sjtuLessonObj, 'jxbmc').map((l) => parseFloat(l.xf)))}{' '}
            学分)
          </div>
          <div className='col-12'>
            <ul className='list-unstyled'>
              {uniqBy(sjtuLessonObj, 'jxbmc').map((lesson) => (
                <li className='d-flex flex-row' key={lesson.jxbmc}>
                  <div>
                    <span
                      className='course-square'
                      style={{ backgroundColor: colorMapping[lesson.jxbmc] }}
                    ></span>
                  </div>
                  <div>
                    <span className='ml-1 d-inline-block'>{lesson.kch}</span>
                    <span className='ml-2 d-inline-block'>{lesson.kcmc}</span>
                    <span className='ml-2 d-inline-block'>{lesson.jszc}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Form.Row className='mb-1'>
          <div className='col-12'>
            <button
              type='button'
              className='btn btn-sm btn-outline-primary'
              onClick={onSyncClick}
              disabled={dataLoading}
            >
              {dataLoading ? (
                <div className='spinner-border spinner-border-sm mr-1 text-primary'></div>
              ) : (
                ''
              )}
              同步数据
            </button>
            <button
              type='button'
              className='btn btn-sm btn-outline-primary ml-3'
              onClick={addToStar}
            >
              将已选课程添加到排课待选
            </button>
          </div>
        </Form.Row>
        <hr />
        <ExportICSForm
          semester={semester}
          selectedLessonObj={sjtuLessonObj}
        ></ExportICSForm>
      </>
    )
  } else {
    return <div>{syncErrorAlert}</div>
  }
}
