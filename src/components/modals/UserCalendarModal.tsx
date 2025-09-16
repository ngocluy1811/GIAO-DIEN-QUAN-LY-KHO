import React, { useState } from 'react';
import { XIcon, ChevronLeftIcon, ChevronRightIcon, PlusIcon, ClockIcon, UsersIcon, MapPinIcon } from 'lucide-react';
interface UserCalendarModalProps {
  onClose: () => void;
}
interface Event {
  id: number;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  participants: string[];
  description: string;
  type: 'meeting' | 'task' | 'reminder';
}
const UserCalendarModal: React.FC<UserCalendarModalProps> = ({
  onClose
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<Event[]>([{
    id: 1,
    title: 'Họp kế hoạch sản xuất tháng 5',
    date: '2023-05-10',
    startTime: '09:00',
    endTime: '10:30',
    location: 'Phòng họp A',
    participants: ['Nguyễn Văn A', 'Trần Thị B', 'Lê Văn C'],
    description: 'Thảo luận kế hoạch sản xuất cho tháng 5 và phân bổ nguồn lực.',
    type: 'meeting'
  }, {
    id: 2,
    title: 'Kiểm kê kho nguyên liệu',
    date: '2023-05-10',
    startTime: '13:30',
    endTime: '16:00',
    location: 'Kho A',
    participants: ['Nguyễn Văn A', 'Phạm Thị D'],
    description: 'Kiểm kê tồn kho nguyên liệu và cập nhật hệ thống.',
    type: 'task'
  }, {
    id: 3,
    title: 'Deadline báo cáo tháng',
    date: '2023-05-12',
    startTime: '17:00',
    endTime: '17:00',
    location: '',
    participants: [],
    description: 'Hạn cuối nộp báo cáo kết quả hoạt động tháng 4.',
    type: 'reminder'
  }, {
    id: 4,
    title: 'Họp với nhà cung cấp',
    date: '2023-05-15',
    startTime: '10:00',
    endTime: '11:30',
    location: 'Phòng họp B',
    participants: ['Nguyễn Văn A', 'Đại diện công ty XYZ'],
    description: 'Thảo luận về hợp đồng cung cấp nguyên liệu mới.',
    type: 'meeting'
  }]);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [isAddingEvent, setIsAddingEvent] = useState(false);
  const [newEvent, setNewEvent] = useState<Partial<Event>>({
    title: '',
    date: new Date().toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '10:00',
    location: '',
    participants: [],
    description: '',
    type: 'meeting'
  });
  const [view, setView] = useState<'month' | 'week' | 'day'>('month');
  const [participantInput, setParticipantInput] = useState('');
  // Functions for calendar navigation
  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };
  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };
  const goToToday = () => {
    setCurrentDate(new Date());
  };
  // Function to generate calendar days
  const generateCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    // First day of the month
    const firstDay = new Date(year, month, 1);
    // Last day of the month
    const lastDay = new Date(year, month + 1, 0);
    // Array to hold all calendar days
    const days = [];
    // Add days from previous month to fill the first week
    const firstDayOfWeek = firstDay.getDay(); // 0 = Sunday, 1 = Monday, etc.
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const prevMonthDay = new Date(year, month, -i);
      days.push({
        date: prevMonthDay,
        isCurrentMonth: false,
        events: getEventsForDate(prevMonthDay)
      });
    }
    // Add days of current month
    for (let i = 1; i <= lastDay.getDate(); i++) {
      const day = new Date(year, month, i);
      days.push({
        date: day,
        isCurrentMonth: true,
        events: getEventsForDate(day)
      });
    }
    // Add days from next month to fill the last week
    const lastDayOfWeek = lastDay.getDay();
    for (let i = 1; i < 7 - lastDayOfWeek; i++) {
      const nextMonthDay = new Date(year, month + 1, i);
      days.push({
        date: nextMonthDay,
        isCurrentMonth: false,
        events: getEventsForDate(nextMonthDay)
      });
    }
    return days;
  };
  // Function to get events for a specific date
  const getEventsForDate = (date: Date) => {
    const dateString = date.toISOString().split('T')[0];
    return events.filter(event => event.date === dateString);
  };
  // Function to handle adding a new event
  const handleAddEvent = () => {
    if (!newEvent.title || !newEvent.date) return;
    const event: Event = {
      id: events.length + 1,
      title: newEvent.title || '',
      date: newEvent.date || new Date().toISOString().split('T')[0],
      startTime: newEvent.startTime || '09:00',
      endTime: newEvent.endTime || '10:00',
      location: newEvent.location || '',
      participants: newEvent.participants || [],
      description: newEvent.description || '',
      type: newEvent.type as 'meeting' | 'task' | 'reminder' || 'meeting'
    };
    setEvents([...events, event]);
    setIsAddingEvent(false);
    setNewEvent({
      title: '',
      date: new Date().toISOString().split('T')[0],
      startTime: '09:00',
      endTime: '10:00',
      location: '',
      participants: [],
      description: '',
      type: 'meeting'
    });
  };
  // Function to add a participant to the new event
  const addParticipant = () => {
    if (!participantInput.trim()) return;
    setNewEvent({
      ...newEvent,
      participants: [...(newEvent.participants || []), participantInput.trim()]
    });
    setParticipantInput('');
  };
  // Function to remove a participant from the new event
  const removeParticipant = (index: number) => {
    const updatedParticipants = [...(newEvent.participants || [])];
    updatedParticipants.splice(index, 1);
    setNewEvent({
      ...newEvent,
      participants: updatedParticipants
    });
  };
  // Calendar days
  const calendarDays = generateCalendarDays();
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-6xl max-h-[90vh] flex flex-col">
        <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-indigo-50">
          <h2 className="text-lg font-medium text-indigo-800">Lịch làm việc</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <XIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <div className="w-64 border-r border-gray-200 bg-gray-50 flex flex-col">
            <div className="p-3">
              <button onClick={() => {
              setIsAddingEvent(true);
              setSelectedEvent(null);
            }} className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 flex items-center justify-center">
                <PlusIcon className="h-4 w-4 mr-2" />
                Thêm sự kiện
              </button>
            </div>
            <div className="border-b border-gray-200">
              <div className="flex">
                <button className={`flex-1 py-2 text-center text-sm font-medium ${view === 'month' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-500 hover:text-gray-700'}`} onClick={() => setView('month')}>
                  Tháng
                </button>
                <button className={`flex-1 py-2 text-center text-sm font-medium ${view === 'week' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-500 hover:text-gray-700'}`} onClick={() => setView('week')}>
                  Tuần
                </button>
                <button className={`flex-1 py-2 text-center text-sm font-medium ${view === 'day' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-500 hover:text-gray-700'}`} onClick={() => setView('day')}>
                  Ngày
                </button>
              </div>
            </div>
            <div className="p-3 border-b border-gray-200">
              <div className="text-sm font-medium mb-2">Sự kiện sắp tới</div>
              <div className="space-y-2">
                {events.filter(event => new Date(event.date) >= new Date()).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).slice(0, 5).map(event => <div key={event.id} className="p-2 bg-white border border-gray-200 rounded-md cursor-pointer hover:bg-gray-50" onClick={() => {
                setSelectedEvent(event);
                setIsAddingEvent(false);
              }}>
                      <div className="font-medium text-sm">{event.title}</div>
                      <div className="text-xs text-gray-500">
                        {new Date(event.date).toLocaleDateString('vi-VN')} •{' '}
                        {event.startTime}
                      </div>
                    </div>)}
                {events.filter(event => new Date(event.date) >= new Date()).length === 0 && <div className="text-sm text-gray-500 text-center py-2">
                    Không có sự kiện sắp tới
                  </div>}
              </div>
            </div>
            <div className="p-3">
              <div className="text-sm font-medium mb-2">Chú thích</div>
              <div className="space-y-2">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                  <span className="text-xs">Cuộc họp</span>
                </div>
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                  <span className="text-xs">Công việc</span>
                </div>
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
                  <span className="text-xs">Nhắc nhở</span>
                </div>
              </div>
            </div>
          </div>
          {/* Main content */}
          <div className="flex-1 flex flex-col">
            {/* Calendar header */}
            <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
              <div className="flex items-center">
                <button onClick={prevMonth} className="p-1 rounded-full hover:bg-gray-200">
                  <ChevronLeftIcon className="h-5 w-5" />
                </button>
                <h3 className="mx-4 font-medium">
                  {currentDate.toLocaleString('vi-VN', {
                  month: 'long',
                  year: 'numeric'
                })}
                </h3>
                <button onClick={nextMonth} className="p-1 rounded-full hover:bg-gray-200">
                  <ChevronRightIcon className="h-5 w-5" />
                </button>
              </div>
              <button onClick={goToToday} className="px-3 py-1 text-sm bg-gray-200 rounded-md hover:bg-gray-300">
                Hôm nay
              </button>
            </div>
            {/* Calendar view */}
            {view === 'month' && <div className="flex-1 overflow-y-auto p-4">
                <div className="grid grid-cols-7 gap-1">
                  {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(day => <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
                      {day}
                    </div>)}
                  {calendarDays.map((day, index) => <div key={index} className={`border rounded-md p-1 min-h-[80px] ${day.isCurrentMonth ? 'bg-white' : 'bg-gray-50 text-gray-400'} ${day.date.toDateString() === new Date().toDateString() ? 'border-indigo-500' : 'border-gray-200'}`}>
                      <div className="text-right text-sm p-1">
                        {day.date.getDate()}
                      </div>
                      <div className="space-y-1">
                        {day.events.slice(0, 3).map(event => <div key={event.id} className={`text-xs p-1 rounded-sm truncate cursor-pointer ${event.type === 'meeting' ? 'bg-blue-100 text-blue-800' : event.type === 'task' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`} onClick={() => {
                    setSelectedEvent(event);
                    setIsAddingEvent(false);
                  }}>
                            {event.startTime} {event.title}
                          </div>)}
                        {day.events.length > 3 && <div className="text-xs text-gray-500 text-center">
                            +{day.events.length - 3} sự kiện khác
                          </div>}
                      </div>
                    </div>)}
                </div>
              </div>}
            {/* Event details view */}
            {selectedEvent && <div className="flex-1 overflow-y-auto p-4">
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <h3 className="font-medium text-lg mb-2">
                    {selectedEvent.title}
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-start">
                      <ClockIcon className="h-5 w-5 text-gray-400 mr-2" />
                      <div>
                        <div className="text-sm">
                          {new Date(selectedEvent.date).toLocaleDateString('vi-VN')}
                        </div>
                        <div className="text-sm">
                          {selectedEvent.startTime} - {selectedEvent.endTime}
                        </div>
                      </div>
                    </div>
                    {selectedEvent.location && <div className="flex items-start">
                        <MapPinIcon className="h-5 w-5 text-gray-400 mr-2" />
                        <div className="text-sm">{selectedEvent.location}</div>
                      </div>}
                    {selectedEvent.participants.length > 0 && <div className="flex items-start">
                        <UsersIcon className="h-5 w-5 text-gray-400 mr-2" />
                        <div>
                          <div className="text-sm font-medium mb-1">
                            Người tham gia:
                          </div>
                          <div className="space-y-1">
                            {selectedEvent.participants.map((participant, index) => <div key={index} className="text-sm">
                                  {participant}
                                </div>)}
                          </div>
                        </div>
                      </div>}
                    <div className="pt-3 border-t border-gray-200">
                      <div className="text-sm font-medium mb-1">Mô tả:</div>
                      <div className="text-sm text-gray-600">
                        {selectedEvent.description || 'Không có mô tả'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>}
            {/* Add event form */}
            {isAddingEvent && <div className="flex-1 overflow-y-auto p-4">
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <h3 className="font-medium text-lg mb-4">Thêm sự kiện mới</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Tiêu đề
                      </label>
                      <input type="text" value={newEvent.title || ''} onChange={e => setNewEvent({
                    ...newEvent,
                    title: e.target.value
                  })} className="w-full border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Nhập tiêu đề sự kiện" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Ngày
                        </label>
                        <input type="date" value={newEvent.date || ''} onChange={e => setNewEvent({
                      ...newEvent,
                      date: e.target.value
                    })} className="w-full border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Giờ bắt đầu
                        </label>
                        <input type="time" value={newEvent.startTime || ''} onChange={e => setNewEvent({
                      ...newEvent,
                      startTime: e.target.value
                    })} className="w-full border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Giờ kết thúc
                        </label>
                        <input type="time" value={newEvent.endTime || ''} onChange={e => setNewEvent({
                      ...newEvent,
                      endTime: e.target.value
                    })} className="w-full border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Địa điểm
                      </label>
                      <input type="text" value={newEvent.location || ''} onChange={e => setNewEvent({
                    ...newEvent,
                    location: e.target.value
                  })} className="w-full border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Nhập địa điểm" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Loại sự kiện
                      </label>
                      <select value={newEvent.type || 'meeting'} onChange={e => setNewEvent({
                    ...newEvent,
                    type: e.target.value as any
                  })} className="w-full border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                        <option value="meeting">Cuộc họp</option>
                        <option value="task">Công việc</option>
                        <option value="reminder">Nhắc nhở</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Người tham gia
                      </label>
                      <div className="flex">
                        <input type="text" value={participantInput} onChange={e => setParticipantInput(e.target.value)} className="flex-1 border border-gray-300 rounded-l-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Nhập tên người tham gia" />
                        <button onClick={addParticipant} className="bg-indigo-600 text-white py-2 px-4 rounded-r-md hover:bg-indigo-700">
                          Thêm
                        </button>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {newEvent.participants?.map((participant, index) => <div key={index} className="bg-gray-100 text-gray-800 text-xs rounded-full px-3 py-1 flex items-center">
                            {participant}
                            <button onClick={() => removeParticipant(index)} className="ml-1 text-gray-500 hover:text-gray-700">
                              &times;
                            </button>
                          </div>)}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Mô tả
                      </label>
                      <textarea value={newEvent.description || ''} onChange={e => setNewEvent({
                    ...newEvent,
                    description: e.target.value
                  })} rows={3} className="w-full border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Nhập mô tả sự kiện" />
                    </div>
                  </div>
                  <div className="mt-6 flex justify-end space-x-3">
                    <button onClick={() => setIsAddingEvent(false)} className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100">
                      Hủy
                    </button>
                    <button onClick={handleAddEvent} className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
                      Lưu sự kiện
                    </button>
                  </div>
                </div>
              </div>}
          </div>
        </div>
      </div>
    </div>;
};
export default UserCalendarModal;