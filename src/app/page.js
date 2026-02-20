"use client";

import { useEffect, useState } from "react";
import axios from "axios";

export default function Home() {
  const [meetings, setMeetings] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [participantEmail, setParticipantEmail] = useState("");
  const [participantName, setParticipantName] = useState("");

  useEffect(() => {
    fetchMeetings();
  }, []);

  const fetchMeetings = () => {
    axios
      .get("http://localhost:8000/api/v1/meeting/meetings")
      .then((res) => setMeetings(res.data))
      .catch((err) => console.log(err));
  };

  const handleDelete = (id) => {
    if (!confirm("Are you sure you want to delete this meeting?")) return;

    axios
      .delete(`http://localhost:8000/api/v1/meeting/meetings/${id}/`)
      .then(() => fetchMeetings())
      .catch((err) => console.log(err));
  };
  const handleParticipantDelete = (m_id,id) => {
    if (!confirm("Are you sure you want to delete this meeting?")) return;

    axios
      .delete(`http://localhost:8000/api/v1/meeting/participants/meeting/${m_id}/${id}/`)
      .then(() => fetchMeetings())
      .catch((err) => console.log(err));
  };
  const handleParticipantAdd = (meeting) => {
    setSelectedMeeting(meeting);
    setShowModal(true);
  };

  const handleParticipantSubmit = () => {
    if (!participantEmail) {
      alert("Email is required");
      return;
    }

    axios
      .post(
        `http://localhost:8000/api/v1/meeting/participants/meeting/${selectedMeeting.id}/`,
        {
          email: participantEmail,
          name: participantName,
        }
      )
      .then(() => {
        alert("Participant added successfully!");
        setShowModal(false);
        setParticipantEmail("");
        setParticipantName("");
      })
      .catch((err) => {
        console.log(err);
        alert("Failed to add participant");
      });
  };

  return (
    <div className="p-8 font-sans bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-8 text-center">Meetings</h1>

      {meetings.length === 0 ? (
        <p className="text-center text-gray-500">No meetings found.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {meetings.map((m) => (
            <div
              key={m.id}
              className="bg-white rounded-lg shadow-md p-6 flex flex-col justify-between"
            >
              <div>
                <h2 className="text-xl font-semibold mb-2">{m.title}</h2>
                <p className="text-gray-600 mb-1">
                  {new Date(m.start_time).toLocaleString()} -{" "}
                  {new Date(m.end_time).toLocaleString()}
                </p>
                <p className="text-gray-500 mb-4">{m.description}</p>
                <ul>
                  {m.participants.map((p) => (
                    <div className="flex">
                      <li className="mb-2 font-bold ">{p.name}- {p.email}</li>

                      <button
                        onClick={() => handleParticipantDelete(m.id,p.id)}
                        className="bg-red-500 hover:bg-red-600 text-white p-1 ml-5 mb-5 rounded-md transition"
                      >
                        Delete
                      </button>



                    </div>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-2 mt-auto">
                <button
                  onClick={() => window.location.href = `/meeting/${m.id}`}
                  className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 rounded-md transition"
                >
                  View
                </button>

                <button
                  onClick={() => alert("Edit feature coming soon!")}
                  className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-md transition"
                >
                  Edit
                </button>

                <button
                  onClick={() => handleParticipantAdd(m)}
                  className="flex-1 bg-indigo-500 hover:bg-indigo-600 text-white py-2 rounded-md transition"
                >
                  Add participants
                </button>

                <button
                  onClick={() => handleDelete(m.id)}
                  className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded-md transition"
                >
                  Delete
                </button>

                <button
                  onClick={() =>
                    window.location.href = `http://localhost:8000/api/v1/meeting/meetings/${m.id}/export/`
                  }
                  className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white py-2 rounded-md transition"
                >
                  Export ICS
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96">
            <h2 className="text-xl font-semibold mb-4">
              Add Participant to "{selectedMeeting.title}"
            </h2>

            <input
              type="text"
              placeholder="Name"
              value={participantName}
              onChange={(e) => setParticipantName(e.target.value)}
              className="w-full border border-gray-300 rounded-md p-2 mb-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <input
              type="email"
              placeholder="Email"
              value={participantEmail}
              onChange={(e) => setParticipantEmail(e.target.value)}
              className="w-full border border-gray-300 rounded-md p-2 mb-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowModal(false)}
                className="bg-gray-300 hover:bg-gray-400 text-black py-2 px-4 rounded-md transition"
              >
                Cancel
              </button>
              <button
                onClick={handleParticipantSubmit}
                className="bg-indigo-500 hover:bg-indigo-600 text-white py-2 px-4 rounded-md transition"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}