import { useState } from "react";
import "./App.css";
import { apiKey, URL } from "./constants";
import Answer from "./components/Answer";
import { IoIosArrowDown } from "react-icons/io";
import { RiDeleteBin6Line } from "react-icons/ri";
import { FaLongArrowAltRight } from "react-icons/fa";
import { CgSpinner } from "react-icons/cg";

function App() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState([]);
  const [recentHistory, setRecentHistory] = useState(
    JSON.parse(localStorage.getItem("history")) || []
  );
  const [selectedHistory, setSelectedHistory] = useState(null);
  const [loading, setLoading] = useState(false);

  const askQuestion = async () => {
    if (!question && !selectedHistory) {
      return false;
    }
    setLoading(true);

    if (question) {
      let history;
      try {
        const stored = JSON.parse(localStorage.getItem("history"));
        history = Array.isArray(stored) ? stored : [];
      } catch {
        history = [];
      }
      history = [question, ...history];
      localStorage.setItem("history", JSON.stringify(history));
      setRecentHistory(history);

    }

    // if (localStorage.getItem("history")) {
    //   let history = JSON.parse(localStorage.getItem("history")) || [];
    //   console.log(history);
    //   history = [...history, question];
    //   localStorage.setItem("history", JSON.stringify(history))
    //   setRecentHistory(history);
    // } else {
    //   localStorage.setItem("history", JSON.stringify([question]))
    //   setRecentHistory([question])
    // }

    try {
      const payloadData = question ? question : selectedHistory;
      const payload = {
        contents: [
          {
            parts: [{ text: payloadData }],
          },
        ],
      };
      let response = await fetch(URL, {
        method: "POST",
        headers: {
          "x-goog-api-key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        // const msg = data?.error?.message || "API error";
        alert("You have exceeded the quota limit. Please try again later.");
        return;
      }
      let result =
        data?.candidates[0]?.content?.parts[0]?.text || "No Response";
      result = result.split("* ");
      result = result.map((item) => {
        return item.trim();
      });

      setAnswer([
        ...answer,
        { type: "q", text: payloadData },
        { type: "a", text: result },
      ]);
      setQuestion("");
    } catch (error) {
      if (error?.code === 429) {
        alert("You have exceeded the quota limit. Please try again later.");
      } else {
        console.log("Error", error);
      }
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = () => {
    localStorage.removeItem("history");
    setRecentHistory([]);
    alert("History cleared");
  };

  const handleKeyDown = (e) => {
    if (e.key == "Enter") {
      askQuestion();
    }
  };

  const handleHistoryClick = (item) => {
    setSelectedHistory(item);
    setQuestion(item);
    setQuestion("");
  }

  // console.log(recentHistory);
  return (
    <>
      <div className="grid grid-cols-5 h-screen text-center">
        <div className="col-span-1 bg-zinc-800">
          <div>
            <h1 className="text-center text-2xl text-white font-bold py-5">
              Gemini 3{" "}
            </h1>
          </div>
          <div className="flex justify-between ">
            <div className="text-zinc-500 flex justify-left items-end">
              <span className="  px-2 select-none ">Recent History</span>
              <span className=" text-left cursor-pointer">
                <IoIosArrowDown />
              </span>
            </div>
            <button
              onClick={clearHistory}
              className="text-zinc-500 flex justify-left items-end cursor-pointer hover:text-zinc-300 px-2"
            >
              <RiDeleteBin6Line />
            </button>
          </div>

          <ul className="overflow-scroll scrollbar-hide h-96 text-left">
            {recentHistory &&
              recentHistory?.map((item) => {
                return (
                  <li
                    onClick={() => handleHistoryClick(item)}
                    key={item}
                    className="truncate text-zinc-500 text-left px-2 py-1  border-zinc-700 cursor-pointer hover:bg-zinc-700 hover:text-zinc-300 rounded-xl m-1"
                  >
                    <span>{item}</span>
                  </li>
                );
              })}
          </ul>
        </div>
        <div className="col-span-4 p-10">
          <div className="container h-110 overflow-scroll scrollbar-hide ">
            <div className="text-zinc-300">
              <ul>
                {answer.map((item, index) => (
                  <div
                    key={index}
                    className={item.type == "q" ? "flex justify-end " : ""}
                  >
                    {item.type == "q" ? (
                      <li
                        key={index}
                        className="text-right p-3 border-2 border-zinc-800 bg-zinc-800 rounded-tl-3xl rounded-bl-3xl rounded-br-3xl my-3"
                      >
                        <Answer
                          ans={item.text}
                          index={index}
                          totalResult={1}
                          type={item.type}
                        />
                      </li>
                    ) : (
                      item?.text?.map((ansItem, ansIndex) => (
                        <li key={ansIndex} className="text-left p-1 ">
                          <Answer
                            ans={ansItem}
                            index={ansIndex}
                            totalResult={item.length}
                            type={item.type}
                          />
                        </li>
                      ))
                    )}
                  </div>
                ))}
              </ul>
            </div>
          </div>
          <div className="flex text-white bg-zinc-800 w-1/2 m-auto rounded-4xl border border-zinc-700 h-16">
            <input
              value={question}
              onKeyDown={handleKeyDown}
              onChange={(e) => setQuestion(e.target.value)}
              type="text"
              placeholder="Ask me anything"
              className="w-full h-full outline-none py-3 pl-5 bg-transparent"
            />
            {/* <div className="flex items-center"> */}
            <button
              onClick={askQuestion}
              className={`p-3 flex items-center gap-1  ${question.trim() ? "text-zinc-300 hover:text-zinc-200 cursor-pointer" : "text-zinc-500"} `}
              disabled={!question.trim() || loading}
            >
              {loading ? (
                "Loading..."
              ) : (
                <>
                  {" "}
                  <span className="hidden sm:block">Ask</span>
                  <FaLongArrowAltRight />
                </>
              )}
            </button>
            {/* </div> */}
          </div>
        </div>
      </div>
    </>
  );
}

export default App;
