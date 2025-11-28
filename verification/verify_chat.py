from playwright.sync_api import sync_playwright

def verify_chat_ui():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        # Navigate to the app
        try:
            page.goto("http://localhost:3000")

            # Wait for the chat interface to load
            page.wait_for_selector("text=Next.js + AWS Bedrock Chatbot")

            # Check for the initial empty state message
            page.wait_for_selector("text=Ask me anything about AWS Bedrock!")

            # Take a screenshot of the initial state
            page.screenshot(path="verification/chat_initial.png")

            # Type a message
            page.fill("input[placeholder='Type your message...']", "Hello, who are you?")

            # Take a screenshot with input
            page.screenshot(path="verification/chat_input.png")

            # Since we can't actually hit Bedrock without creds, we can't test the full flow easily
            # without mocking, but we can verify the UI structure.
            # We can try to submit and see if the "Thinking..." state appears or if it fails gracefully.

            page.click("button[type='submit']")

            # Wait a bit for the interaction
            page.wait_for_timeout(2000)

            # Take a screenshot of the loading/error state
            page.screenshot(path="verification/chat_interaction.png")

        except Exception as e:
            print(f"Error: {e}")
        finally:
            browser.close()

if __name__ == "__main__":
    verify_chat_ui()
