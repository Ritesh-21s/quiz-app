import { initializeApp } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-app.js";
import { getDatabase, ref, set , get , push } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-database.js";

const firebaseConfig = {
  databaseURL: "https://quiz-app-dd5ee-default-rtdb.asia-southeast1.firebasedatabase.app/"
};

const app = initializeApp(firebaseConfig);
const data_base = getDatabase(app);


let starter = 1;
let no_ques = 0;
let data_object = {};
document.querySelector(".input-el-no-of-q").addEventListener('input' , ()=>{
    no_ques = Number(document.querySelector(".input-el-no-of-q").value);
    data_object ={};
    for(let i = 1;i <=no_ques ; i++){
        data_object[`question-${i}`] = {};
        //data_object.push(question-${i} = {})
    }
    console.log(data_object);
});
document.querySelector(".js-next-button").addEventListener('click' , ()=>{

    data_getter();
    
    starter += 1;

    //console.log(starter);

    if(starter > no_ques){
        publish_generator();
    }
    
    question_no_update(starter);

    if(Object.keys(data_object[`question-${starter}`]).length === 0){

        // removing typed text
        document.querySelector(".js-question-textarea").value = '';
        
        document.querySelectorAll(".js-options-textarea").forEach((element)=>{
            element.value = '';
        
        });
        
        document.querySelectorAll(".js-option-selector-checkbox").forEach((element)=>{
            element.checked = false;
        });

    }
    else{
        regetter(starter);

    }
    
    
});

//previous button operations

document.querySelector(".js-pre-button").addEventListener('click' , ()=>{

    data_getter();

    if(starter > 1){
        starter = starter - 1;

        question_no_update(starter);

        regetter(starter);

}
});

function question_no_update(starter){
    document.querySelector('.js-question-para').innerHTML = `${starter}) Question`;
}

function regetter(starter){
    const ques_obj = data_object[`question-${starter}`];

    document.querySelector(".js-question-textarea").value = ques_obj['question'];

    let index = 1;

    document.querySelectorAll(".js-options-textarea").forEach((element)=>{
        element.value = ques_obj[`options`][`option-${index}`];
        index = index + 1;
    });

    document.querySelectorAll(".js-option-selector-checkbox").forEach((element)=>{
        if(element.dataset.optionValue == ques_obj['correct-option']){
            element.checked = true;
        }

    });

}
function data_getter(){

    const question = document.querySelector(".js-question-textarea").value;
    let options = [];
    document.querySelectorAll(".js-options-textarea").forEach((element)=>{
        options.push(element.value);
    });

    data_object[`question-${starter}`][`question`] = question;
    data_object[`question-${starter}`][`options`] = {}; 

    for(let i = 1; i <=4 ; i++){
        data_object[`question-${starter}`][`options`][`option-${i}`] = options[i-1];
    }
    
    let option = 0;
    document.querySelectorAll(".js-option-selector-checkbox").forEach((element)=>{
    if(element.checked){
        option=Number(element.dataset.optionValue);
        
    }
    });
    data_object[`question-${starter}`]['correct-option'] = option;

}

function publish_generator(){
    document.querySelector(".js-content-div").innerHTML =`
        <div class="publish-div">
            <div class="question-div-outlet">
                <p class="question-div">Enter the quiz title : </p>
                <textarea placeholder="Enter your quiz name..." class="options-textarea js-options-textarea"></textarea>
            </div>
            <div class="question-div-outlet">
                <p class="question-div">Enter the quiz code : </p>
                <input class="quiz-code-input-field js-quiz-code-input-field" placeholder="Enter your quiz code..">
            </div>
            <div class="question-div-outlet">
                <p class="question-div">Enter the duration :</p>
                <input class="quiz-code-input-field js-duration-field" placeholder="* minutes">
            </div>
            <button class="publish-button js-publish-button">Publish</button>
            <div class="js-acknowledge-div">        
            <div>
        </div>

    `;

    document.querySelector(".js-publish-button").addEventListener("click" , ()=>{
        const quiz_title = document.querySelector(".js-options-textarea").value;
        const quiz_code = document.querySelector(".js-quiz-code-input-field").value;
        const minutes = Number(document.querySelector(".js-duration-field").value)
        data_object["quiz_title"] = quiz_title;
        data_object["no_ques"] = no_ques;
        data_object["duration"] = minutes;
        console.log(data_object);
        const new_location = ref(data_base , `${quiz_code}`);
        set(new_location , data_object);
        const quizCodesRef = ref(data_base , "quiz-codes");
        push(quizCodesRef , quiz_code);
        document.querySelector(".js-acknowledge-div").classList.add("question-div-outlet");
        document.querySelector(".js-acknowledge-div").innerHTML =`<span class="question-div">Your quiz has been published successfully</span> <img class="thumbs-up-img" src="images/thumbs-up.jpg">`;
    });
}

const quizCodesRef = ref(data_base , "quiz-codes")



