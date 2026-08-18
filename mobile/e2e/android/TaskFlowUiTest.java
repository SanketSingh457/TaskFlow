package com.taskflow.e2e;

import com.android.uiautomator.core.UiDevice;
import com.android.uiautomator.core.UiObject;
import com.android.uiautomator.core.UiScrollable;
import com.android.uiautomator.core.UiSelector;
import com.android.uiautomator.testrunner.UiAutomatorTestCase;

/**
 * Device-level smoke test for the release APK.
 *
 * The runner starts with a clean app on the login screen. It registers a real
 * account through the UI, creates a task through the live API, completes it,
 * and deletes it. The backend and MongoDB must be running before this test.
 */
public final class TaskFlowUiTest extends UiAutomatorTestCase {
    private static final long TIMEOUT_MS = 15_000L;

    public void testAuthenticatedTaskLifecycle() throws Exception {
        UiDevice device = getUiDevice();
        String taskTitle = "APK E2E Task";
        String email = "apkui" + System.currentTimeMillis() + "@taskflow.test";

        UiObject serverSettings = byDescription("Server connection");
        require(serverSettings.waitForExists(TIMEOUT_MS), "Server settings were not shown");
        serverSettings.click();
        setInput("http://10.0.2.2:4000/api", "http://127.0.0.1:4000/api", false);
        UiObject saveServer = byDescription("Save");
        require(saveServer.waitForExists(TIMEOUT_MS), "Save-server button was not shown");
        saveServer.click();

        UiObject registerTab = byDescription("Register");
        require(registerTab.waitForExists(TIMEOUT_MS), "Registration tab was not shown");
        registerTab.click();

        setInput("e.g. Shashank", "APK Tester");
        setInput("you@example.com", email);
        setInput("At least 8 characters", "FlowTest9A");
        setInput("Repeat password", "FlowTest9A");

        UiObject createAccount = byDescription("Create account");
        require(createAccount.waitForExists(TIMEOUT_MS), "Create-account button was not shown");
        createAccount.click();

        UiObject homeHeading = byText("What matters now?");
        require(homeHeading.waitForExists(TIMEOUT_MS), "Authenticated home screen did not load");

        UiObject addTask = byDescription("Add a new task");
        require(addTask.waitForExists(TIMEOUT_MS), "Add-task button was not shown");
        addTask.click();

        setInput("What needs to happen?", taskTitle);

        UiScrollable form = new UiScrollable(new UiSelector().scrollable(true));
        form.setAsVerticalList();
        UiObject createTask = form.getChildByDescription(
            new UiSelector().description("Create task"), "Create task", true
        );
        require(createTask.waitForExists(TIMEOUT_MS), "Create-task button was not shown");
        createTask.click();

        UiObject createdTask = byText(taskTitle);
        require(createdTask.waitForExists(TIMEOUT_MS), "Created task did not appear in the list");

        UiObject completeTask = byDescription("Mark " + taskTitle + " as completed");
        require(completeTask.waitForExists(TIMEOUT_MS), "Complete-task control was not shown");
        completeTask.click();
        require(
            byDescription("Mark " + taskTitle + " as pending").waitForExists(TIMEOUT_MS),
            "Task did not change to completed state"
        );

        UiObject deleteTask = byDescription("Delete " + taskTitle);
        require(deleteTask.waitForExists(TIMEOUT_MS), "Delete-task control was not shown");
        deleteTask.click();

        UiObject confirmDelete = new UiObject(
            new UiSelector().textMatches("(?i)delete").className("android.widget.Button")
        );
        require(confirmDelete.waitForExists(TIMEOUT_MS), "Delete confirmation was not shown");
        confirmDelete.click();
        require(createdTask.waitUntilGone(TIMEOUT_MS), "Deleted task remained in the list");

        device.waitForIdle();
    }

    private void setInput(String placeholder, String value) throws Exception {
        setInput(placeholder, value, true);
    }

    private void setInput(String placeholder, String value, boolean hideKeyboard) throws Exception {
        UiObject input = byText(placeholder);
        require(input.waitForExists(TIMEOUT_MS), "Input was not shown: " + placeholder);
        input.click();
        getUiDevice().waitForIdle();
        require(input.setText(value), "Could not set input: " + placeholder);
        // Hide the IME so lower form fields remain physically clickable.
        if (hideKeyboard) {
            getUiDevice().pressBack();
        }
        getUiDevice().waitForIdle();
    }

    private UiObject byDescription(String description) {
        return new UiObject(new UiSelector().description(description));
    }

    private UiObject byText(String text) {
        return new UiObject(new UiSelector().text(text));
    }

    private static void require(boolean condition, String message) {
        if (!condition) {
            throw new AssertionError(message);
        }
    }
}
