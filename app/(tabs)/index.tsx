//Inbox View — holds the unsorted todos (status="inbox") with a floating field + button to capture new ones
import { TodoListScreen } from '@/components/todo-list-screen';

export default function InboxScreen() {
  return <TodoListScreen status="inbox" heading="Inbox" addMode="input" searchable={false} />;
}
