'use client'
import Header from '../_components/header.js'
import {
  Carousel,
  Col,
  Container,
  Row,
  InputGroup,
  Button,
  Form,
  Spinner,
} from 'react-bootstrap'
import styles from './quiz.module.scss'

export default function QuizPage() {
  return (
    <>
      <Header variant="dark" />
      <Container className={styles.section}>開發中</Container>
    </>
  )
}
