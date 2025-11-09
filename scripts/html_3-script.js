import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getDatabase, ref, get } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";


const firebaseConfig = {
  databaseURL: "https://quiz-app-dd5ee-default-rtdb.asia-southeast1.firebasedatabase.app"
};


const app = initializeApp(firebaseConfig);
const db = getDatabase(app);


const quizCodesRef = ref(db, 'quiz-codes');
let quiz_codes = [];
let data_object;
get(quizCodesRef).then((snapshot) =>{
  
  if(snapshot.exists()){
    quiz_codes = Object.values(snapshot.val());
    console.log(quiz_codes)
  }

})

function score_func(quiz_code , user_quiz_code){
  let score = 0
  quiz_code = lower_case_convertor(quiz_code)
  quiz_code = quiz_code.split("")
  user_quiz_code = user_quiz_code.split("")

  for(let i = 0 ; i < user_quiz_code.length ; i++){
    let ch = user_quiz_code[i]
    let match_found = false
    let index = null
    for(let j = 0; j < quiz_code.length;j++){
      if(ch === quiz_code[j]){
        match_found = true;
        index = j
        break
      }
    }
    if(match_found){
      score = score + 1
      quiz_code.splice(index , 1)
    }
  }
  return score
}

function uni_func(user_quiz_code , quiz_codes){
  let best_match_list = []
  let quiz_codes_dict = {}
  quiz_codes.forEach(
    (quiz_code) =>{
      let score = score_func(lower_case_convertor(quiz_code) , user_quiz_code)
      quiz_codes_dict[quiz_code] = score
    }
  )



  for(let i = 0; i < 3 ; i++){
    let best_match = ""
    let maxi = 0
    for(let [key , score] of Object.entries(quiz_codes_dict)){
      score = quiz_codes_dict[key]
      if(score > maxi){
        maxi = score
        best_match = key
      }
    }
    if(best_match){
      best_match_list.push(best_match)
      delete quiz_codes_dict[best_match]
      
    }
  }

  return best_match_list


}


document.querySelector(".js-quiz-code-input-field").addEventListener("input" , ()=>{
  const top_search = document.querySelector(".js-top-search-founder")
  top_search.innerHTML = ''
  let user_quiz_code = document.querySelector(".js-quiz-code-input-field").value

  user_quiz_code = lower_case_convertor(user_quiz_code)

  let best_match_list = uni_func(user_quiz_code , quiz_codes)

  console.log(best_match_list)
  

  best_match_list.forEach((best_match)=>{
    top_search.innerHTML += `<div class="top-search js-top-search">${best_match}</div>`
  })

  document.querySelectorAll(".js-top-search").forEach(
    (selected_quiz) =>{
      selected_quiz.addEventListener("click" , () =>{
        html_generator(selected_quiz.innerHTML)
      });
    }
  )
  

})

function lower_case_convertor(user_quiz_code){
  let temp_str = ""
  for(let i = 0 ; i < user_quiz_code.length ; i++)
  {
    let ch = user_quiz_code[i]
    if(ch.charCodeAt(0) > 64 && ch.charCodeAt(0) < 91){
      ch = String.fromCharCode(ch.charCodeAt(0) + 32)
    }
    temp_str = temp_str + ch
  }
  return temp_str
}

function html_generator(quiz_code){
  const data_loc = ref(db , `${quiz_code}`);

  get(data_loc).then((snapshot) =>{
    if(snapshot.exists()){
      data_object = snapshot.val()
      console.log(data_object);
    }

  document.querySelector("body").classList.add("body-after")
    
  document.querySelector("body").innerHTML = `
  <div class="header-section">
    <div class="img-div">
      <img class="logo" src="../images/quiz-app-logo.jpg">
    </div>
    <div class="middle-part">
      <h2>
        ${data_object["quiz_title"]}
      </h2>
    </div>
    <div class="duration-section">
      Duration: <span class="hour">01</span>:<span class="minute">00</span>:<span class="second">00</span> hrs
    </div>
  </div>
  <div class="js-question-container">
  </div>
  `;

  fetch_minutes_hours_value()
  setInterval(update_clock , 1)
  
  const option_tracker = 1

  for(let i = 1; i <= Number(data_object["no_ques"]);i++){

  document.querySelector(".js-question-container").innerHTML += `
    
      <div class="question-block" style="margin-bottom: 20px; background-color:white;
      padding:20px;
      border-radius:10px;">
        <div class="question-div">
          <div class="question-no-div">${i})</div>
          <div class="question">${data_object[`question-${i}`]["question"]}</div>
        </div>

        <label class="option-container js-option-container-${i}${option_tracker}">
          <input type="radio" name="option-${i}" class="option-${i}">
          <div class="option-text">${data_object[`question-${i}`]["options"][`option-${option_tracker}`]}</div>
        </label>

        <label class="option-container js-option-container-${i}${option_tracker + 1}">
          <input type="radio" name="option-${i}" class="option-${i}">
          <div class="option-text">${data_object[`question-${i}`]["options"][`option-${option_tracker+1}`]}</div>
        </label>

        <label class="option-container js-option-container-${i}${option_tracker + 2}">
          <input type="radio" name="option-${i}" class="option-${i}">
          <div class="option-text">${data_object[`question-${i}`]["options"][`option-${option_tracker+2}`]}</div>
        </label>

        <label class="option-container js-option-container-${i}${option_tracker + 3}">
          <input type="radio" name="option-${i}" class="option-${i}">
          <div class="option-text">${data_object[`question-${i}`]["options"][`option-${option_tracker+3}`]}</div>
        </label>
      </div>
  `;
  }  
  document.querySelector(".js-question-container").innerHTML += `
    <button type="button" class="sumbit-button js-sumbit-button">
      Submit
    </button>
  `;

  document.querySelector(".js-sumbit-button").addEventListener("click" , ()=>{
    
    evaluator();
  })


  })
}
function fetch_minutes_hours_value(){
  let minutes = data_object['duration']
  let no_hours = 0
  while(minutes > 60){
    minutes -= 60
    no_hours += 1
  }
  localStorage.setItem("minutes" , JSON.stringify(minutes));
  localStorage.setItem("no_hours" , JSON.stringify(no_hours));
  localStorage.setItem("seconds" , JSON.stringify(0));
}

function update_clock(){
  
  let minutes = JSON.parse(localStorage.getItem("minutes"))
  let no_hours = JSON.parse(localStorage.getItem("no_hours"))
  //console.log(minutes,no_hours)
  let seconds = JSON.parse(localStorage.getItem("seconds"))
  if(minutes + seconds === 0){
    if(no_hours <= 0){
      //clearInterval(set_interval_id)
      evaluator();
      return
    }
    no_hours -= 1
    minutes = 59
    seconds = 60
  }
  if(seconds === 0){
    minutes -= 1
    seconds = 60
  }
  seconds -= 1

  let str_hour;
  let str_minute;
  let str_second;

  if(no_hours < 10){
    str_hour = "0" + no_hours
  }
  else{
    str_hour = no_hours
  }
  if(minutes < 10){
    str_minute = "0" + minutes
  }
  else{
    str_minute = minutes
  }
  if(seconds < 10){
    str_second = "0" + seconds
  }
  else{
    str_second = seconds
  }
  document.querySelector(".hour").textContent = str_hour
  document.querySelector(".minute").textContent = str_minute
  document.querySelector('.second').textContent = str_second

  localStorage.setItem("minutes" , JSON.stringify(minutes));
  localStorage.setItem("no_hours" , JSON.stringify(no_hours));
  localStorage.setItem("seconds" , JSON.stringify(seconds));

}


function evaluator(){

  let answers = {}
  let wrongly_answered = []

  for(let i = 1;i <= data_object["no_ques"];i++){
    let option_no = 1
    document.querySelectorAll(`.option-${i}`).forEach(
      (element) =>{
        if(data_object[`question-${i}`]["correct-option"]  != option_no){
          if(element.checked){
            wrongly_answered.push(
              {
                'left_index':i,
                'right_index':option_no
              }
            )
          }

        }
        if(element.checked){
        
          answers[`question-${i}`] = option_no
          
        }
        option_no = option_no + 1
      }
    )
    
  }
  console.log(answers)
  console.log(wrongly_answered)

  let score = 0
  for(let i = 1; i<= data_object["no_ques"];i++){
    const userAnswer = answers[`question-${i}`];
    const correctAnswer = data_object[`question-${i}`]["correct-option"];
    if(userAnswer == correctAnswer){
      score += 1
    }
    //indicating user correct and wrong answers

    //green indication for correct answers
    document.querySelector(`.js-option-container-${i}${correctAnswer}`).classList.add("option-green-indicator")
  }
  console.log(score)

  //indicating user correct and wrong answers

  //red indication for wrong answers

  for(let i = 0;i < wrongly_answered.length ; i++){
    let obj = wrongly_answered[i]
    document.querySelector(`.js-option-container-${obj['left_index']}${obj['right_index']}`).classList.add("option-red-indicator")
    
  }


  document.querySelector(".js-sumbit-button").remove();

  let body = document.querySelector("body")
  body.insertAdjacentHTML("beforeend" , `
    <div class="score-div">
      You scored! ${score} out of ${data_object['no_ques']}
    </div>
  ` ) 


  body.classList.add('body-padding')

  localStorage.setItem("minutes" , JSON.stringify(0))
  localStorage.setItem("no_hours" , JSON.stringify(0))
  localStorage.setItem("seconds" , JSON.stringify(0))


}



