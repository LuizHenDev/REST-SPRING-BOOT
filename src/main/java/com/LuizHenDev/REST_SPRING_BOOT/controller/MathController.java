package com.LuizHenDev.REST_SPRING_BOOT.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/math")
public class MathController {

    @RequestMapping("/sum/{number1}/{number2}")
    public double addition(
            @PathVariable double number1,
            @PathVariable double number2

    ) {
        return number1 + number2;
    }

    @RequestMapping("/sub/{number1}/{number2}")
    public double subtraction(
            @PathVariable double number1,
            @PathVariable double number2
    ) {
        return number1 - number2;
    }

    @RequestMapping("/mult/{number1}/{number2}")
    public double multiplication(
            @PathVariable double number1,
            @PathVariable double number2
    ){
        return number1 * number2;
    }
    @RequestMapping("/div/{number1}/{number2}")
    public double division(
            @PathVariable double number1,
            @PathVariable double number2
    ){
        if (number2 ==0){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Division by zero is not allowed");
        }
        return number1 / number2;
    }

}