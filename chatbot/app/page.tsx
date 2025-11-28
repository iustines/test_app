import styles from './page.module.scss';
import { Chat } from "@/components/chat";

export default function Home() {
  return (
    <main className={styles.main}>
      <div className={styles.header}>
        <p className={styles.description}>
          Next.js + AWS Bedrock Chatbot
        </p>
      </div>

      <Chat />

      <div className={styles.footer}>
        <p>Powered by AWS Bedrock & Next.js Server Actions</p>
      </div>
    </main>
  );
}
